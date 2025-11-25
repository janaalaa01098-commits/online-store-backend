const express = require('express');
const router = express.Router();
const controller = require('../controllers/userInterestController');
const { authenticateJWT, authorizeAdmin } = require('../middleware/authMiddleware');

// User
router.post('/', authenticateJWT, controller.addUserInterests);
router.get('/', authenticateJWT, controller.getUserInterests);

// Admin
router.get('/admin/all', authenticateJWT, authorizeAdmin, controller.getAllUserInterests);
router.get('/admin/:userId', authenticateJWT, authorizeAdmin, controller.getUserInterestsByAdmin);

module.exports = router;
