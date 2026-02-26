const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth');
const authMiddleware = require('../middleware/auth');

/**
 * Authentication Routes
 */

// Register
router.post('/register', authController.register);

// Login
router.post('/login', authController.login);

// Get Profile (Protected)
router.get('/me', authMiddleware, authController.getProfile);

module.exports = router;
