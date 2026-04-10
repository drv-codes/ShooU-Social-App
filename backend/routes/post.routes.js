const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const { uploadPost, getFeed, getMyPosts, getUserPosts, likePost, commentPost } = require('../controllers/post.controller');

router.post('/upload', protect, upload.single('image'), uploadPost);
router.get('/feed', protect, getFeed);
router.get('/my', protect, getMyPosts);
router.get('/user/:id', protect, getUserPosts);
router.put('/:id/like', protect, likePost);
router.post('/:id/comment', protect, commentPost);

module.exports = router;