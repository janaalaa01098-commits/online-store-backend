const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const winston = require("winston");

// Logger setup
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: "auth.log" }),
  ],
});

const SECRET_KEY = process.env.SECRET_KEY || "123456789";

exports.adminLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).send("Email and password are required");

  try {
    const [results] = await db.query("SELECT * FROM admin WHERE email = ?", [email]);

    if (results.length === 0)
      return res.status(401).send("Invalid email or password");

    const admin = results[0];

    const validPassword = await bcrypt.compare(password, admin.password);
    if (!validPassword)
      return res.status(401).send("Invalid email or password");

    const token = jwt.sign({ adminId: admin.admin_id }, SECRET_KEY, { expiresIn: '24h' });
    console.log('Login successful, token generated');
    // res.send({ token });

    logger.info("Admin logged in", { adminId: admin.admin_id });
    res.json({ token });
  } catch (err) {
    logger.error("Admin login error", { error: err.message });
    res.status(500).send("Internal server error");
  }
};



// exports.getAllUsers = async (req, res) => {
//   try {
//     const [users] = await db.query("SELECT user_id, email, phone, created_at FROM user");
//     res.json(users);
//   } catch (err) {
//     res.status(500).send("Server error");
//   }
// };

// exports.getUserById = async (req, res) => {
//   try {
//     const [user] = await db.query("SELECT * FROM user WHERE user_id = ?", [req.params.id]);
//     if (user.length === 0) return res.status(404).send("User not found");
//     res.json(user[0]);
//   } catch (err) {
//     res.status(500).send("Server error");
//   }
// };


// exports.updateAdminRole = async (req, res) => {
//   const { role } = req.body;
//   const allowedRoles = ["super_admin", "admin", "moderator"];

//   if (!allowedRoles.includes(role)) return res.status(400).send("Invalid role");

//   try {
//     await db.query("UPDATE admin SET role = ? WHERE admin_id = ?", [role, req.params.id]);
//     res.send("Admin role updated");
//   } catch (err) {
//     res.status(500).send("Server error");
//   }
// };


// await db.query("INSERT INTO admin_logs (admin_id, action) VALUES (?, ?)", [
//   req.user.adminId,
//   `Changed role of admin ID ${req.params.id} to ${role}`
// ]);
