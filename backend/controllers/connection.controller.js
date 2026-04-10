const Connection = require('../models/Connection');
const Notification = require('../models/Notification');
const PublicProfile = require('../models/PublicProfile');

exports.connectUser = async (req, res) => {
    const { targetId } = req.params;
    if (targetId === req.user._id.toString()) return res.status(400).json({ error: "Self" });
    let conn = await Connection.findOne({ $or: [{ requester: req.user._id, recipient: targetId }, { requester: targetId, recipient: req.user._id }] });
    if (!conn) {
        conn = await Connection.create({ requester: req.user._id, recipient: targetId, status: 'pending' });
        await Notification.create({ userId: targetId, senderId: req.user._id, type: 'request', text: 'sent you a peer request.', metaId: conn._id });
        req.app.get('io').to(targetId).emit('new_notification');
    }
    res.json(conn);
};

exports.acceptRequest = async (req, res) => {
    const conn = await Connection.findOne({ requester: req.params.targetId, recipient: req.user._id, status: 'pending' });
    if (!conn) return res.status(404).json({ error: "No request" });
    conn.status = 'connected';
    await conn.save();
    await Notification.create({ userId: req.params.targetId, senderId: req.user._id, type: 'accept', text: 'accepted your request.', metaId: conn._id });
    req.app.get('io').to(req.params.targetId).emit('new_notification');
    res.json(conn);
};

exports.removePeer = async (req, res) => {
    await Connection.findOneAndDelete({ $or: [{ requester: req.user._id, recipient: req.params.targetId }, { requester: req.params.targetId, recipient: req.user._id }] });
    res.json({ message: "Removed" });
};

exports.getConnections = async (req, res) => {
    const conns = await Connection.find({ $or: [{ requester: req.user._id }, { recipient: req.user._id }], status: 'connected' });
    const formatted = await Promise.all(conns.map(async c => {
        const otherId = c.requester.toString() === req.user._id.toString() ? c.recipient : c.requester;
        const pub = await PublicProfile.findOne({ userId: otherId });
        return pub ? { _id: c._id, userId: otherId, realName: pub.name, realAvatar: pub.photo } : null;
    }));
    res.json(formatted.filter(x => x));
};