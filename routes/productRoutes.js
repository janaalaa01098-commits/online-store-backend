const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { authenticateJWT, authorizeAdmin, authorizeCustomer } = require("../middleware/authMiddleware");


// For creating/updating with image upload

router.post("/creating", authenticateJWT, authorizeAdmin, productController.createProduct);
router.put('/updating/:product_id', authenticateJWT, authorizeAdmin, productController.updateProduct);
router.get("/get", productController.getProducts);
router.get("/getByID/:product_id", productController.getProductById);
router.delete("/delete/:product_id", authenticateJWT, authorizeAdmin, productController.deleteProduct);


module.exports = router;
