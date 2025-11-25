const express = require("express");
const router = express.Router();
const { adminLogin } = require("../controllers/adminAuthController");
const { getAllUserProfiles } = require("../controllers/adminController");
const { getAllUsersAddresses } = require("../controllers/adminController");
const { getUserAddressesById } = require("../controllers/adminController");
const { getUserProfileById } = require("../controllers/adminController");
const { getAllUserDataWithRelations } = require("../controllers/adminController");
const { getSingleUserDataWithRelations } = require("../controllers/adminController");
const { authenticateJWT, authorizeAdmin } = require("../middleware/authMiddleware");

// Admin login route
router.post("/login", adminLogin);

// Get full user + profile info by user_id
router.get("/users", authenticateJWT, authorizeAdmin, getAllUserProfiles);
router.get("/users/:id", authenticateJWT, authorizeAdmin, getUserProfileById);

// Get all user data with relations + Get user by ID (including profile if needed)
router.get("/user-data", authenticateJWT, authorizeAdmin, getAllUserDataWithRelations);
router.get("/user-data/:id", authenticateJWT, authorizeAdmin, getSingleUserDataWithRelations);


// Get all addresses of all users + Get user by ID (including profile if needed)
router.get("/addresses", authenticateJWT, authorizeAdmin, getAllUsersAddresses);
router.get("/addresses/:id", authenticateJWT, authorizeAdmin, getUserAddressesById);

module.exports = router;

// // Example protected route: Admin dashboard
// router.get("/dashboard", authenticateJWT, authorizeAdmin, (req, res) => { res.send(`Welcome, Admin ID: ${req.user.adminId}`); });


// router.get(
//   "/super-admin-only",
//   authenticateJWT,
//   authorizeAdmin,
//   restrictToRoles("super_admin"),
//   (req, res) => {
//     res.send("Welcome, Super Admin!");
//   }
// );



// router.get(
//   "/summary",
//   authenticateJWT,
//   authorizeAdmin,
//   restrictToRoles("admin", "super_admin"),
//   async (req, res) => {
//     try {
//       const [[{ totalUsers }]] = await db.query("SELECT COUNT(*) AS totalUsers FROM user");
//       const [[{ newUsers }]] = await db.query("SELECT COUNT(*) AS newUsers FROM user WHERE created_at > NOW() - INTERVAL 7 DAY");
//       res.json({ totalUsers, newUsers });
//     } catch (err) {
//       res.status(500).send("Server error");
//     }
//   }
// );




