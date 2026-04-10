const PublicProfile = require('../models/PublicProfile');
const AnonProfile = require('../models/AnonProfile');
const Connection = require('../models/Connection');
const Post = require('../models/Post');

// ✅ FIX: Calculate counts for "Me"
exports.getMe = async (req, res) => {
  try {
      let pub = await PublicProfile.findOne({ userId: req.user._id });
      let anon = await AnonProfile.findOne({ userId: req.user._id });
      
      // Defaults
      if (!pub) pub = await PublicProfile.create({ userId: req.user._id, name: "User", username: `u${Math.floor(Math.random()*9999)}` });
      if (!anon) anon = await AnonProfile.create({ userId: req.user._id, nickname: `Ghost` });

      // Calculate Stats
      const postsCount = await Post.countDocuments({ userId: req.user._id });
      const peersCount = await Connection.countDocuments({ 
          $or: [{ requester: req.user._id }, { recipient: req.user._id }], 
          status: 'connected' 
      });

      // Send flat object with counts
      res.json({ 
          public: { ...pub._doc, postsCount, peersCount }, 
          anon 
      });
  } catch (err) { res.status(500).json({ error: "Profile load failed" }); }
};

exports.updatePublicProfile = async (req, res) => {
  try {
      const updateData = { ...req.body };
      if (req.file) updateData.photo = req.file.path;
      const updated = await PublicProfile.findOneAndUpdate({ userId: req.user._id }, updateData, { new: true });
      res.json(updated);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// ✅ FIX: Calculate counts for "Others"
exports.getUserProfile = async (req, res) => {
    try {
        const pub = await PublicProfile.findOne({ userId: req.params.id });
        if (!pub) return res.status(404).json({ error: "User not found" });

        const conn = await Connection.findOne({
            $or: [{ requester: req.user._id, recipient: req.params.id }, { requester: req.params.id, recipient: req.user._id }]
        });
        
        let status = 'none';
        if (conn) status = conn.status === 'connected' ? 'connected' : (conn.requester.toString() === req.user._id.toString() ? 'pending_sent' : 'pending_received');

        const postsCount = await Post.countDocuments({ userId: req.params.id });
        const peersCount = await Connection.countDocuments({ 
            $or: [{ requester: req.params.id }, { recipient: req.params.id }], 
            status: 'connected' 
        });

        res.json({ ...pub._doc, connectionStatus: status, postsCount, peersCount });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.searchUsers = async (req, res) => {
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
};

exports.getSuggestions = async (req, res) => {
    const users = await PublicProfile.find({ userId: { $ne: req.user._id } }).limit(10);
    // Add connection status to suggestions too
    const results = await Promise.all(users.map(async u => {
        const conn = await Connection.findOne({ $or: [{ requester: req.user._id, recipient: u.userId }, { requester: u.userId, recipient: req.user._id }] });
        let status = 'none';
        if (conn) status = conn.status === 'connected' ? 'connected' : (conn.requester.toString() === req.user._id.toString() ? 'pending_sent' : 'pending_received');
        return { ...u._doc, connectionStatus: status };
    }));
    res.json(results);
};