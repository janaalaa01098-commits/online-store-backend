const express = require('express');
const router = express.Router();
const templateMessageController = require('../controllers/templateMessageController');
const { authenticateJWT, authorizeAdmin, authorizeCustomer } = require("../middleware/authMiddleware");


router.post('/', authenticateJWT, authorizeAdmin, templateMessageController.createMessage);
router.get('/', authenticateJWT, authorizeAdmin, templateMessageController.getAllMessages);
router.get('/:id', authenticateJWT, authorizeAdmin, templateMessageController.getMessageById);
router.put('/message/:id', authenticateJWT, authorizeAdmin, templateMessageController.updateMessage);
router.delete('/:id', authenticateJWT, authorizeAdmin, templateMessageController.deleteMessage);
router.post('/send/:id', authenticateJWT, authorizeAdmin, templateMessageController.sendMessageToAllUsers);

module.exports = router;
