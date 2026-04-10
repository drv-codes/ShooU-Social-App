const express = require('express');
const router = express.Router(); // ✅ Fixed: Capital 'R'
const { signup, login } = require('../controllers/auth.controller');

router.post('/signup', signup);
router.post('/login', login);

module.exports = router;