const Message = require('../models/Message');

exports.getMessages = async (req, res) => {
    const msgs = await Message.find({
        $or: [{ sender: req.user._id, recipient: req.params.otherUserId }, { sender: req.params.otherUserId, recipient: req.user._id }]
    }).sort({ createdAt: 1 });
    res.json(msgs);
};