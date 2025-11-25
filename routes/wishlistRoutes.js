const express = require("express");
const router = express.Router();
const wishlistController = require("../controllers/wishlistController");
const { authenticateJWT, authorizeAdmin ,authorizeCustomer} = require("../middleware/authMiddleware");

// User APIs
router.post("/", authenticateJWT, wishlistController.addToWishlist);
router.get("/", authenticateJWT, wishlistController.getUserWishlist);
router.get("/:id", authenticateJWT, wishlistController.getWishlistItemById);
router.delete("/:id", authenticateJWT, wishlistController.removeFromWishlist);
router.get("/getCount/s", authenticateJWT, wishlistController.getUserItemsCount);

// Admin APIs
router.get("/admin/all", authenticateJWT, authorizeAdmin, wishlistController.getAllWishlistsWithDetails);
router.get("/admin/user/:id", authenticateJWT, authorizeAdmin, wishlistController.getWishlistByUserId);

module.exports = router;
