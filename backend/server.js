require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createServer } = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// --- 1. SETUP ---
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

// --- 2. CONFIGURATION ---
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: { folder: 'velour_chat', resource_type: 'auto', allowed_formats: ['jpg', 'png', 'jpeg', 'webp', 'mp4', 'mov'] }
});
const upload = multer({ storage: storage });

// --- 3. DATABASE MODELS ---
const UserSchema = new mongoose.Schema({ email: { type: String, unique: true }, password: String });
const PublicProfileSchema = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, name: String, username: String, bio: { type: String, default: "" }, photo: String });
const AnonProfileSchema = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, nickname: String });
const ConnectionSchema = new mongoose.Schema({ requester: mongoose.Schema.Types.ObjectId, recipient: mongoose.Schema.Types.ObjectId, status: { type: String, enum: ['pending', 'connected'], default: 'pending' } });
const NotificationSchema = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, senderId: mongoose.Schema.Types.ObjectId, type: String, text: String, read: { type: Boolean, default: false }, metaId: String, createdAt: { type: Date, default: Date.now } });
const PostSchema = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, user: { name: String, avatar: String }, caption: String, image: String, type: String, likes: [mongoose.Schema.Types.ObjectId], comments: [Object], time: { type: Date, default: Date.now } });
const MessageSchema = new mongoose.Schema({ sender: mongoose.Schema.Types.ObjectId, recipient: mongoose.Schema.Types.ObjectId, text: String, image: String, createdAt: { type: Date, default: Date.now } });

const User = mongoose.model('User', UserSchema);
const PublicProfile = mongoose.model('PublicProfile', PublicProfileSchema);
const AnonProfile = mongoose.model('AnonProfile', AnonProfileSchema);
const Connection = mongoose.model('Connection', ConnectionSchema);
const Notification = mongoose.model('Notification', NotificationSchema);
const Post = mongoose.model('Post', PostSchema);
const Message = mongoose.model('Message', MessageSchema);

// --- 4. MIDDLEWARE ---
const protect = async (req, res, next) => {
  if (req.headers.authorization?.startsWith('Bearer')) {
    try {
      const decoded = jwt.verify(req.headers.authorization.split(' ')[1], process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      if(req.user) next(); else res.status(401).json({ error: 'User not found' });
    } catch (error) { res.status(401).json({ error: 'Not authorized' }); }
  } else { res.status(401).json({ error: 'No token' }); }
};

const populatePostUser = async (post, currentUserId) => {
    const pub = await PublicProfile.findOne({ userId: post.userId });
    return {
        ...post._doc,
        user: { name: pub?.name || "Unknown", avatar: pub?.photo || "https://via.placeholder.com/150" },
        isLiked: (post.likes || []).includes(currentUserId)
    };
};

// --- 5. ROUTES ---

// Auth
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { email, password, name, username } = req.body;
        if (await User.findOne({ email })) return res.status(400).json({ error: "User exists" });
        const user = await User.create({ email, password: await bcrypt.hash(password, 10) });
        await PublicProfile.create({ userId: user._id, name, username, photo: "https://via.placeholder.com/150" });
        await AnonProfile.create({ userId: user._id, nickname: `Ghost_${Math.floor(Math.random()*999)}` });
        res.status(201).json({ token: jwt.sign({ id: user._id }, process.env.JWT_SECRET), _id: user._id });
    } catch(e) { res.status(500).json({error: e.message}) }
});

// ... Auth routes ...

// ✅ CRITICAL: PLACE THIS BEFORE THE GENERIC '/:id' ROUTE
app.get('/api/users/:id/peers', protect, async (req, res) => {
    try {
        const conns = await Connection.find({ 
            $or: [{ requester: req.params.id }, { recipient: req.params.id }], 
            status: 'connected' 
        });
        
        const peers = await Promise.all(conns.map(async c => {
            const otherId = c.requester.toString() === req.params.id ? c.recipient : c.requester;
            const pub = await PublicProfile.findOne({ userId: otherId });
            return pub ? { ...pub._doc, userId: otherId } : null;
        }));
        
        res.json(peers.filter(p => p));
    } catch(e) {
        console.error("Peer fetch error:", e);
        res.status(500).json({ error: "Failed to fetch peers" });
    }
});

// ... then the rest of your routes (like /api/feed, /api/users/:id, etc) ...

app.post('/api/auth/login', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (user && (await bcrypt.compare(req.body.password, user.password))) {
            res.json({ token: jwt.sign({ id: user._id }, process.env.JWT_SECRET), _id: user._id });
        } else { res.status(401).json({ error: "Invalid credentials" }); }
    } catch(e) { res.status(500).json({error: e.message}) }
});

// Profile
app.get('/api/me', protect, async (req, res) => {
    try {
        let pub = await PublicProfile.findOne({ userId: req.user._id });
        let anon = await AnonProfile.findOne({ userId: req.user._id });
        if (!pub) pub = await PublicProfile.create({ userId: req.user._id, name: "User", username: "user"+Date.now(), photo: "https://via.placeholder.com/150" });
        res.json({ public: pub, anon });
    } catch(e) { res.status(500).json({error: e.message}) }
});

app.put('/api/me/public', protect, upload.single('photo'), async (req, res) => {
    const updateData = { ...req.body };
    if (req.file) updateData.photo = req.file.path;
    const updated = await PublicProfile.findOneAndUpdate({ userId: req.user._id }, updateData, { new: true });
    if (updated) await Post.updateMany({ userId: req.user._id }, { $set: { 'user.name': updated.name, 'user.avatar': updated.photo } });
    res.json(updated);
});

// Feed & Posts
app.get('/api/feed', protect, async (req, res) => {
    const posts = await Post.find().sort({ time: -1 });
    res.json(await Promise.all(posts.map(p => populatePostUser(p, req.user._id))));
});

app.get('/api/posts/my', protect, async (req, res) => {
    const posts = await Post.find({ userId: req.user._id }).sort({ time: -1 });
    res.json(await Promise.all(posts.map(p => populatePostUser(p, req.user._id))));
});

app.get('/api/posts/user/:id', protect, async (req, res) => {
    try {
        const targetId = req.params.id;
        const currentId = req.user._id.toString();
        if (targetId === currentId) {
            const posts = await Post.find({ userId: targetId }).sort({ time: -1 });
            return res.json(await Promise.all(posts.map(p => populatePostUser(p, req.user._id))));
        }
        const conn = await Connection.findOne({
            $or: [
                { requester: currentId, recipient: targetId, status: 'connected' },
                { requester: targetId, recipient: currentId, status: 'connected' }
            ]
        });
        if (conn) {
            const posts = await Post.find({ userId: targetId }).sort({ time: -1 });
            return res.json(await Promise.all(posts.map(p => populatePostUser(p, req.user._id))));
        }
        res.json([]);
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch posts" });
    }
});

app.post('/api/upload', protect, upload.single('image'), async (req, res) => {
    const pub = await PublicProfile.findOne({ userId: req.user._id });
    const isVideo = req.file && (req.file.path.endsWith('.mp4') || req.file.path.includes('video'));
    const post = await Post.create({ userId: req.user._id, user: { name: pub.name, avatar: pub.photo }, caption: req.body.caption, image: req.file ? req.file.path : null, type: isVideo ? 'video' : 'image', likes: [], comments: [] });
    res.json(await populatePostUser(post, req.user._id));
});

// Chat Media Upload
app.post('/api/chat/upload', protect, upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    res.json({ url: req.file.path });
});

// User Search & Suggestions
app.get('/api/users/search', protect, async (req, res) => {
    const query = req.query.q;
    if (!query) return res.json([]);
    const users = await PublicProfile.find({ name: { $regex: query, $options: 'i' } }).limit(20);
    const results = await Promise.all(users.map(async u => {
        if (u.userId.toString() === req.user._id.toString()) return null;
        const conn = await Connection.findOne({ $or: [{ requester: req.user._id, recipient: u.userId }, { requester: u.userId, recipient: req.user._id }] });
        let status = 'none';
        if (conn) status = conn.status === 'connected' ? 'connected' : (conn.requester.toString() === req.user._id.toString() ? 'pending_sent' : 'pending_received');
        return { ...u._doc, connectionStatus: status };
    }));
    res.json(results.filter(u => u));
});

app.get('/api/users/suggestions', protect, async (req, res) => {
    try {
        const users = await PublicProfile.find({ userId: { $ne: req.user._id } }).limit(20);
        const results = await Promise.all(users.map(async u => {
            const conn = await Connection.findOne({ 
                $or: [
                    { requester: req.user._id, recipient: u.userId }, 
                    { requester: u.userId, recipient: req.user._id }
                ] 
            });
            let status = 'none';
            if (conn) {
                if (conn.status === 'connected') status = 'connected';
                else if (conn.requester.toString() === req.user._id.toString()) status = 'pending_sent';
                else status = 'pending_received';
            }
            return { ...u._doc, connectionStatus: status };
        }));
        res.json(results);
    } catch(e) {
        res.status(500).json({ error: "Failed to load suggestions" });
    }
});

// ✅ CRITICAL FIX: "/peers" route MUST come BEFORE "/:id"
app.get('/api/users/:id/peers', protect, async (req, res) => {
    try {
        const conns = await Connection.find({ 
            $or: [{ requester: req.params.id }, { recipient: req.params.id }], 
            status: 'connected' 
        });
        
        const peers = await Promise.all(conns.map(async c => {
            const otherId = c.requester.toString() === req.params.id ? c.recipient : c.requester;
            const pub = await PublicProfile.findOne({ userId: otherId });
            return pub ? { ...pub._doc, userId: otherId } : null;
        }));
        
        res.json(peers.filter(p => p));
    } catch(e) {
        console.error("Peer fetch error:", e);
        res.status(500).json({ error: "Failed to fetch peers" });
    }
});

// Generic User ID Route (Must be AFTER specific routes)
app.get('/api/users/:id', protect, async (req, res) => {
    const pub = await PublicProfile.findOne({ userId: req.params.id });
    if(!pub) return res.status(404).json({error: "Not found"});
    const conn = await Connection.findOne({ $or: [{ requester: req.user._id, recipient: req.params.id }, { requester: req.params.id, recipient: req.user._id }] });
    let status = 'none';
    if (conn) status = conn.status === 'connected' ? 'connected' : (conn.requester.toString() === req.user._id.toString() ? 'pending_sent' : 'pending_received');
    const postsCount = await Post.countDocuments({ userId: req.params.id });
    const peersCount = await Connection.countDocuments({ $or: [{ requester: req.params.id }, { recipient: req.params.id }], status: 'connected' });
    res.json({ ...pub._doc, connectionStatus: status, postsCount, peersCount });
});

// Connections
app.post('/api/connect/:targetId', protect, async (req, res) => {
    const { targetId } = req.params;
    let conn = await Connection.findOne({ $or: [{ requester: req.user._id, recipient: targetId }, { requester: targetId, recipient: req.user._id }] });
    if (!conn) {
        conn = await Connection.create({ requester: req.user._id, recipient: targetId, status: 'pending' });
        await Notification.create({ userId: targetId, senderId: req.user._id, type: 'request', text: 'sent you a peer request.', metaId: conn._id });
        io.to(targetId).emit('new_notification');
    }
    res.json(conn);
});

app.post('/api/connect/:targetId/accept', protect, async (req, res) => {
    const conn = await Connection.findOne({ requester: req.params.targetId, recipient: req.user._id, status: 'pending' });
    if (conn) {
        conn.status = 'connected';
        await conn.save();
        await Notification.create({ userId: req.params.targetId, senderId: req.user._id, type: 'accept', text: 'accepted your request.', metaId: conn._id });
        io.to(req.params.targetId).emit('new_notification');
    }
    res.json(conn || { error: "No request" });
});

app.delete('/api/connect/:targetId', protect, async (req, res) => {
    await Connection.findOneAndDelete({ $or: [{ requester: req.user._id, recipient: req.params.targetId }, { requester: req.params.targetId, recipient: req.user._id }] });
    res.json({ message: "Removed" });
});

// ✅ UPDATED: Include Username in Connections List
app.get('/api/connections', protect, async (req, res) => {
    const conns = await Connection.find({ $or: [{ requester: req.user._id }, { recipient: req.user._id }], status: 'connected' });
    const formatted = await Promise.all(conns.map(async c => {
        const otherId = c.requester.toString() === req.user._id.toString() ? c.recipient : c.requester;
        const pub = await PublicProfile.findOne({ userId: otherId });
        // Added 'username' field below
        return pub ? { _id: c._id, userId: otherId, realName: pub.name, username: pub.username, realAvatar: pub.photo } : null;
    }));
    res.json(formatted.filter(x => x));
});

// Notifications
app.get('/api/notifications', protect, async (req, res) => {
    const notifs = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 });
    const detailed = await Promise.all(notifs.map(async n => {
        const pub = await PublicProfile.findOne({ userId: n.senderId });
        return { ...n._doc, senderName: pub ? pub.name : "Unknown", senderAvatar: pub ? pub.photo : "" };
    }));
    res.json(detailed);
});

app.put('/api/notifications/read', protect, async (req, res) => {
    await Notification.updateMany({ userId: req.user._id, read: false }, { $set: { read: true } });
    res.json({ success: true });
});

app.put('/api/posts/:id/like', protect, async (req, res) => {
    const post = await Post.findById(req.params.id);
    if (!post.likes) post.likes = [];
    const index = post.likes.indexOf(req.user._id);
    if (index === -1) {
        post.likes.push(req.user._id);
        if (post.userId.toString() !== req.user._id.toString()) {
            await Notification.create({ userId: post.userId, senderId: req.user._id, type: 'like', text: 'liked your post.', metaId: post._id });
            io.to(post.userId.toString()).emit('new_notification');
        }
    } else { post.likes.splice(index, 1); }
    await post.save();
    res.json(post.likes);
});

app.delete('/api/posts/:id', protect, async (req, res) => {
    await Post.findByIdAndDelete(req.params.id);
    res.json({ success: true });
});

// Chat History
app.get('/api/messages/:otherUserId', protect, async (req, res) => {
    res.json(await Message.find({ $or: [{ sender: req.user._id, recipient: req.params.otherUserId }, { sender: req.params.otherUserId, recipient: req.user._id }] }).sort({ createdAt: 1 }));
});

// --- 6. START SERVER & SOCKET ---
mongoose.connect(process.env.MONGO_URI).then(() => console.log('✅ DB Connected')).catch(e => console.log('❌ DB Error', e));
const PORT = process.env.PORT || 5001;
httpServer.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

io.on("connection", (socket) => {
    socket.on("join_room", (userId) => { socket.join(userId); });

    socket.on("send_message", async ({ senderId, receiverId, text, image }) => {
        try {
            const msg = await Message.create({ sender: senderId, recipient: receiverId, text, image });
            const messageData = { ...msg._doc, id: msg._id };
            io.to(receiverId).emit("receive_message", messageData);
        } catch (err) { console.error("Socket Error:", err); }
    });
});