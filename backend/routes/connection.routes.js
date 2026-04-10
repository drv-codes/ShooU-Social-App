const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { connectUser, acceptRequest, removePeer, getConnections } = require('../controllers/connection.controller');

router.get('/', protect, getConnections);
router.post('/:targetId', protect, connectUser);
router.post('/:targetId/accept', protect, acceptRequest);
router.delete('/:targetId', protect, removePeer);

module.exports = router;