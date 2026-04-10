const Notification = require('../models/Notification');
const PublicProfile = require('../models/PublicProfile');

exports.getNotifications = async (req, res) => {
    const notifs = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 });
    const detailed = await Promise.all(notifs.map(async n => {
        const pub = await PublicProfile.findOne({ userId: n.senderId });
        return { ...n._doc, senderName: pub ? pub.name : "Unknown", senderAvatar: pub ? pub.photo : "" };
    }));
    res.json(detailed);
};