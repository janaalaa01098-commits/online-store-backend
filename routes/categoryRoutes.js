const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const { authenticateJWT, authorizeAdmin } = require("../middleware/authMiddleware");

// Admin APIs
router.post("/", authenticateJWT, authorizeAdmin, categoryController.createCategory);
router.put("/:id", authenticateJWT, authorizeAdmin, categoryController.updateCategory);
router.delete("/:id", authenticateJWT, authorizeAdmin, categoryController.deleteCategory);

// Public APIs
router.get("/", categoryController.getAllCategories);
router.get("/main", categoryController.getMainCategories);
router.get("/sub/:parentId", categoryController.getSubcategoriesByParent);
router.get("/:id", categoryController.getCategoryById);


module.exports = router;
