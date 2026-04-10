const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const { getMe, updatePublicProfile, getUserProfile, searchUsers, getSuggestions } = require('../controllers/user.controller');

router.get('/me', protect, getMe);
router.put('/me/public', protect, upload.single('photo'), updatePublicProfile);
router.get('/search', protect, searchUsers);
router.get('/suggestions', protect, getSuggestions);
router.get('/:id', protect, getUserProfile);

module.exports = router;