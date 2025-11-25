const db = require("../config/db");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
require("dotenv").config();

// Ensure upload directory exists
const PROFILE_UPLOAD_FOLDER = path.join(__dirname, "../upload/profile");
if (!fs.existsSync(PROFILE_UPLOAD_FOLDER)) {
  fs.mkdirSync(PROFILE_UPLOAD_FOLDER, { recursive: true });
}

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, PROFILE_UPLOAD_FOLDER);
  },
  filename: (req, file, cb) => {
    const uniqueName = `profile-${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage }).single("profile_picture");

exports.updateProfile = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(500).json({ error: "Image upload failed", detail: err.message });
    }

    const userId = req.user.userId;
    const {
      first_name,
      last_name,
      gender,
      date_of_birth,
      email,
      phone
    } = req.body;

    let profilePictureUrl = null;
    if (req.file) {
      profilePictureUrl = `${process.env.BACKEND_URL}/upload/profile/${req.file.filename}`;
    }

    try {
      const [existingProfile] = await db.query("SELECT * FROM profile WHERE user_id = ?", [userId]);

      if (existingProfile.length > 0) {
        // Update existing profile
        await db.query(`
          UPDATE profile SET 
            first_name = ?, 
            last_name = ?, 
            gender = ?, 
            date_of_birth = ?, 
            email = ?, 
            phone = ?, 
            ${profilePictureUrl ? "profile_picture = ?," : ""} 
            updated_at = NOW()
          WHERE user_id = ?
        `, profilePictureUrl
          ? [first_name, last_name, gender, date_of_birth, email, phone, profilePictureUrl, userId]
          : [first_name, last_name, gender, date_of_birth, email, phone, userId]);
      } else {
        // Create new profile
        await db.query(`
          INSERT INTO profile (user_id, first_name, last_name, gender, date_of_birth, email, phone, profile_picture, create_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `, [userId, first_name, last_name, gender, date_of_birth, email, phone, profilePictureUrl]);
      }

      return res.send({ message: "Profile updated successfully" });
    } catch (err) {
      console.error("Profile update error:", err);
      return res.status(500).json({ error: "Server error" });
    }
  });
};

exports.getMyProfile = async (req, res) => {
  const userId = req.user.userId;

  try {
    const [rows] = await db.query("SELECT * FROM profile WHERE user_id = ?", [userId]);
    if (rows.length === 0) {
      return res.status(404).send({ message: "Profile not found" });
    }

    return res.send(rows[0]);
  } catch (err) {
    console.error("Get profile error:", err);
    return res.status(500).send({ error: "Server error" });
  }
};
