const express = require("express");
const router = express.Router();
const productController = require("../controllers/searchController");
const { authenticateJWT, authorizeAdmin, authorizeCustomer } = require("../middleware/authMiddleware");





router.get('/user-search', productController.searchUser);

router.get('/admin/searchAllTest',authenticateJWT, authorizeAdmin, productController.searchAllTest);
router.get('/admin/searchAll',authenticateJWT, authorizeAdmin, productController.searchAll);


router.get('/searchProducts', productController.searchProducts);
router.get('/searchCategories', productController.searchCategories);

router.get('/admin/searchUsers',authenticateJWT, authorizeAdmin, productController.searchUsers);
router.get('/admin/searchProfiles',authenticateJWT, authorizeAdmin, productController.searchProfiles);
router.get('/admin/searchAddresses',authenticateJWT, authorizeAdmin, productController.searchAddresses);
router.get('/admin/searchOrders',authenticateJWT, authorizeAdmin, productController.searchOrders);
router.get('/admin/searchReviews',authenticateJWT, authorizeAdmin, productController.searchReviews);

module.exports = router;
