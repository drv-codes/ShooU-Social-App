const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { getMessages } = require('../controllers/message.controller');

router.get('/:otherUserId', protect, getMessages);
module.exports = router;