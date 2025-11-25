const express = require("express");
const router = express.Router();


const userRoutes = require("./userRoutes");
const adminRoutes = require("./adminRoutes");
const productRoutes = require('./productRoutes');
const MessageRoutes = require('./templateMessageRoutes');
const SearchElasticsearchRoutes = require('./searchElasticsearchRoutes');
const searchRoutes = require('./searchRoutes');
const profileRoutes = require("./profileRoutes");
const addressRoutes = require("./addressRoutes");
const countriesCitiesRoutes = require("./countriesCitiesRoutes");
const categoryRoutes = require("./categoryRoutes");
const wishlistRoutes = require("./wishlistRoutes");
const cartRoutes = require("./cartRoutes");
const interestRoutes = require("./userInterestRoutes");


router.use("/auth", userRoutes);
router.use("/admin", adminRoutes);
router.use("/products", productRoutes);
router.use("/message", MessageRoutes);
router.use("/search", searchRoutes);

router.use("/profile", profileRoutes);
router.use("/address", addressRoutes);
router.use("/location", countriesCitiesRoutes);
router.use("/categories", categoryRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/cart", cartRoutes);
router.use("/interest", interestRoutes);

// router.use("/searchElasticsearch", SearchElasticsearchRoutes);


module.exports = router;


//  http://localhost:3006/api/auth/register