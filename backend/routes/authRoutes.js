const express = require('express');
const router = express.Router();
const { register, login, getProfile } = require('../controllers/authController');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// Public routes
router.post('/login', login);

// Protected routes
router.post('/register', authMiddleware, adminOnly, register);
router.get('/profile', authMiddleware, getProfile);

module.exports = router;
