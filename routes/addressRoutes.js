const express = require("express");
const router = express.Router();
const addressController = require("../controllers/addressController");
const { authenticateJWT} = require("../middleware/authMiddleware");

// Create new address
router.post("/", authenticateJWT, addressController.createAddress);

// Get all addresses for authenticated user
router.get("/", authenticateJWT, addressController.getAddresses);

// Get single address by ID
router.get("/:id", authenticateJWT, addressController.getAddressById);

// Update address by ID
router.put("/:id", authenticateJWT, addressController.updateAddress);

// Delete address by ID
router.delete("/:id", authenticateJWT, addressController.deleteAddress);


module.exports = router;
