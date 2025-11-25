const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const { authenticateJWT, authorizeAdmin } = require("../middleware/authMiddleware");

// User APIs
router.post("/", authenticateJWT, cartController.addToCart);
router.put("/:id", authenticateJWT, cartController.updateCartItemQuantity);
router.get("/", authenticateJWT, cartController.getUserCart);
router.get("/:id", authenticateJWT, cartController.getCartItemById);
router.delete("/:id", authenticateJWT, cartController.removeFromCart);

// Admin APIs
router.get("/admin/all", authenticateJWT, authorizeAdmin, cartController.getAllCartsWithDetails);
router.get("/admin/user/:id", authenticateJWT, authorizeAdmin, cartController.getCartByUserId);

module.exports = router;
