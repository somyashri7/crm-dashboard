const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// These two routes do NOT need authentication
router.post('/register', register);
router.post('/login', login);

// This route needs authentication
router.get('/me', protect, getMe);

module.exports = router;