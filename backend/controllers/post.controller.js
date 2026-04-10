const Post = require('../models/Post');
const PublicProfile = require('../models/PublicProfile');
const Connection = require('../models/Connection');
const Notification = require('../models/Notification');
const populatePostUser = require('../utils/populatePostUser');

exports.uploadPost = async (req, res) => {
    try {
        const pub = await PublicProfile.findOne({ userId: req.user._id });
        const isVideo = req.file && (req.file.path.endsWith('.mp4') || req.file.path.includes('video'));
        const post = await Post.create({
            userId: req.user._id,
            user: { name: pub.name, avatar: pub.photo },
            caption: req.body.caption || "",
            image: req.file ? req.file.path : null,
            type: isVideo ? 'video' : 'image',
            likes: [], comments: []
        });
        res.json(await populatePostUser(post, req.user._id));
    } catch (err) { res.status(500).json({ error: "Upload failed" }); }
};

exports.getFeed = async (req, res) => {
    try {
        const posts = await Post.find().sort({ time: -1 });
        const formatted = await Promise.all(posts.map(p => populatePostUser(p, req.user._id)));
        res.json(formatted);
    } catch (err) { res.status(500).json({ error: "Feed failed" }); }
};

exports.getMyPosts = async (req, res) => {
    const posts = await Post.find({ userId: req.user._id }).sort({ time: -1 });
    res.json(await Promise.all(posts.map(p => populatePostUser(p, req.user._id))));
};

exports.getUserPosts = async (req, res) => {
    const conn = await Connection.findOne({
        $or: [
            { requester: req.user._id, recipient: req.params.id, status: 'connected' },
            { requester: req.params.id, recipient: req.user._id, status: 'connected' }
        ]
    });
    if (req.params.id === req.user._id.toString() || conn) {
        const posts = await Post.find({ userId: req.params.id }).sort({ time: -1 });
        return res.json(await Promise.all(posts.map(p => populatePostUser(p, req.user._id))));
    }
    res.json([]);
};

exports.likePost = async (req, res) => {
    const post = await Post.findById(req.params.id);
    if (!post.likes) post.likes = [];
    const index = post.likes.indexOf(req.user._id);
    if (index === -1) {
        post.likes.push(req.user._id);
        if (post.userId.toString() !== req.user._id.toString()) {
            await Notification.create({ userId: post.userId, senderId: req.user._id, type: 'like', text: 'liked your post.', metaId: post._id });
            req.app.get('io').to(post.userId.toString()).emit('new_notification');
        }
    } else { post.likes.splice(index, 1); }
    await post.save();
    res.json(post.likes);
};

exports.commentPost = async (req, res) => {
    const pub = await PublicProfile.findOne({ userId: req.user._id });
    const post = await Post.findById(req.params.id);
    if (!post.comments) post.comments = [];
    post.comments.push({ userId: req.user._id, username: pub.name, text: req.body.text });
    await post.save();
    
    if (post.userId.toString() !== req.user._id.toString()) {
        await Notification.create({ userId: post.userId, senderId: req.user._id, type: 'comment', text: 'commented on your post.', metaId: post._id });
        req.app.get('io').to(post.userId.toString()).emit('new_notification');
    }
    res.json(post.comments);
};