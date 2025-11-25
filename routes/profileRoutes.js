const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profileController");
const { authenticateJWT, authorizeAdmin, authorizeCustomer } = require("../middleware/authMiddleware");

// Get own profile
router.get("/me", authenticateJWT, profileController.getMyProfile);

// Create or update profile
router.post("/update", authenticateJWT, profileController.updateProfile);

module.exports = router;
