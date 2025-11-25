const db = require("../config/db"); // MySQL connection pool
const validator = require('validator'); // Import validator
const { sendOtp, generateOtp } = require("../utils/otpUtils"); // OTP utilities
const { formatPhoneNumber, isValidPhoneNumber } = require("../utils/phoneUtils"); // Phone utilities

// const crypto = require("crypto-js");

const bcrypt = require('bcrypt');
const winston = require("winston");
const jwt = require('jsonwebtoken');
const SECRET_KEY = process.env.SECRET_KEY; // Match authMiddleware's key
if (!SECRET_KEY) throw new Error("Missing SECRET_KEY in environment");


// Logger setup for enhanced logging
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: "auth.log" })
  ]
});

// Helper function for sending response with status and message
function sendResponse(res, status, message) {
  return res.status(status).send({ message });
}

// Password hashing and verification
// const hashPassword = (password) => {
//   return crypto.SHA256(password).toString();
// };
// const verifyPassword = (inputPassword, storedHash) => {
//   return hashPassword(inputPassword) === storedHash;
// };


const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

const verifyPassword = async (inputPassword, storedHash) => {
  return await bcrypt.compare(inputPassword, storedHash);
};


exports.register = async (req, res) => {
  const { email, password, phone, first_name, last_name } = req.body;
  let connection;

  try {
    connection = await db.getConnection();

    // Input validation
    if (!email || !password || !phone || !first_name || !last_name) {
      return res
        .status(400)
        .send("Email, password, phone, first_name, and last_name are required");
    }

    if (!validator.isEmail(email)) {
      return res.status(400).send("Invalid email format");
    }

    if (
      !validator.isLength(password, { min: 8 }) ||
      !/\d/.test(password) ||
      !/[a-zA-Z]/.test(password) ||
      /\s/.test(password)
    ) {
      return res.status(400).send("Password must be at least 8 characters long, contain both numbers and letters, and have no spaces");
    }

    const formattedPhone = formatPhoneNumber(phone);
    if (!isValidPhoneNumber(formattedPhone)) {
      return res.status(400).send("Invalid phone number");
    }

    await connection.beginTransaction();

    // Check if email or phone already exists
    const [[emailCheck], [phoneCheck]] = await Promise.all([
      connection.query("SELECT email FROM user WHERE email = ?", [email]),
      connection.query("SELECT phone FROM user WHERE phone = ?", [formattedPhone]),
    ]);

    if (emailCheck.length > 0) {
      await connection.rollback();
      return res.status(409).send("Email already exists");
    }

    if (phoneCheck.length > 0) {
      await connection.rollback();
      return res.status(409).send("Phone already exists");
    }

    const hashedPassword = await hashPassword(password);
    const emailOtp = generateOtp();
    const phoneOtp = generateOtp();

    // Create user entry
    const [result] = await connection.query(
      "INSERT INTO user (email, password, phone, email_otp, phone_otp, create_at) VALUES (?, ?, ?, ?, ?, NOW())",
      [email, hashedPassword, formattedPhone, emailOtp, phoneOtp]
    );

    const userId = result.insertId;

    // Fetch created_at timestamp
    const [newUser] = await connection.query(
      "SELECT create_at FROM user WHERE user_id = ?",
      [userId]
    );

    const createdAt = new Date(newUser[0].create_at);
    const otpExpiryTime = new Date(createdAt.getTime() + 5 * 60 * 1000); // 5 minutes later

    // Update OTP expiry times
    await connection.query(
      "UPDATE user SET email_otp_expiry = ?, phone_otp_expiry = ? WHERE user_id = ?",
      [otpExpiryTime, otpExpiryTime, userId]
    );


    await connection.query(
      "INSERT INTO profile (user_id, first_name, last_name, email, phone, create_at) VALUES (?, ?, ?, ?, ?, NOW())",
      [userId, first_name, last_name, email, formattedPhone]
    );



    // Send OTPs
    await sendOtp(email, null, emailOtp, "email");
    await sendOtp(null, formattedPhone, phoneOtp, "phone");

    await connection.commit();
    res.status(201).send("User registered and profile created successfully");
  } catch (err) {
    if (connection) await connection.rollback();
    console.error("Error registering user:", err);
    res.status(500).send("Internal server error");
  } finally {
    if (connection) connection.release();
  }
};



// exports.register = async (req, res) => {
//   const { email, password, phone } = req.body;
//   let connection;

//   try {
//     connection = await db.getConnection();

//     // Ensure all required fields are provided
//     if (!email || !password || !phone) {
//       return res.status(400).send("All fields are required");
//     }

//     // Validate email and password (example)
//     if (!validator.isEmail(email)) return res.status(400).send("Invalid email format");
//     if (password.length < 8) return res.status(400).send("Password must be at least 8 characters");

//     // Format and validate phone number (ensure the phone number is valid)
//     const formattedPhone = formatPhoneNumber(phone);
//     if (!isValidPhoneNumber(formattedPhone)) return res.status(400).send("Invalid phone number");

//     await connection.beginTransaction();

//     // Check if email or phone already exists
//     const [[emailCheck], [phoneCheck]] = await Promise.all([
//       connection.query("SELECT email FROM user WHERE email = ?", [email]),
//       connection.query("SELECT phone FROM user WHERE phone = ?", [formattedPhone])
//     ]);

//     if (emailCheck.length > 0) {
//       await connection.rollback();
//       return res.status(409).send("Email already exists");
//     }
//     if (phoneCheck.length > 0) {
//       await connection.rollback();
//       return res.status(409).send("Phone already exists");
//     }

//     // Hash the password before saving it
//     const hashedPassword = await hashPassword(password);

//     // Generate OTP for email and phone
//     const emailOtp = generateOtp();
//     const phoneOtp = generateOtp();

//     // Insert the user into the database without first_name and last_name
//     const [result] = await connection.query(
//       "INSERT INTO user (email, password, phone, email_otp, phone_otp) VALUES (?, ?, ?, ?, ?)",
//       [email, hashedPassword, formattedPhone, emailOtp, phoneOtp]
//     );

//     // Send OTPs to the user's email and phone using sendOtp function
//     await sendOtp(email, null, emailOtp, "email");
//     await sendOtp(null, formattedPhone, phoneOtp, "phone");

//     // Commit the transaction
//     await connection.commit();

//     res.status(201).send("User registered successfully");
//   } catch (err) {
//     if (connection) await connection.rollback();
//     console.error("Error registering user:", err);
//     res.status(500).send("Internal server error");
//   } finally {
//     if (connection) connection.release();
//   }
// };

// Combined login with either email or phone
exports.login = async (req, res) => {
  const { email, phone, password } = req.body;

  if ((!email && !phone) || !password) {
    return res.status(400).send("Email or phone and password are required");
  }

  try {
    let user;
    let identifier;

    if (email) {
      // Login using email
      const [result] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
      if (result.length === 0) {
        return res.status(400).send("Invalid email or password");
      }
      user = result[0];
      identifier = "email";
    } else {
      // Login using phone
      const formattedPhone = formatPhoneNumber(phone);
      if (!isValidPhoneNumber(formattedPhone)) {
        return res.status(400).send("Invalid phone number");
      }

      const [result] = await db.query("SELECT * FROM user WHERE phone = ?", [formattedPhone]);
      if (result.length === 0) {
        return res.status(400).send("Invalid phone or password");
      }
      user = result[0];
      identifier = "phone";
    }

    // Require at least one verified contact method
    if (user.is_email_otp === 0 && user.is_phone_otp === 0) {
      return res.status(401).send(
        "You must verify either your email or phone number to continue."
      );
    }

    // Verify the password
    const validPassword = await verifyPassword(password, user.password);
    if (!validPassword) {
      return res.status(400).send(`Invalid ${identifier} or password`);
    }

    // Generate JWT token
    const token = jwt.sign({ userId: user.user_id }, SECRET_KEY, {
      expiresIn: "1h",
    });

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.user_id,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).send("Internal server error");
  }
};


// Login user and generate JWT token
exports.loginEmail = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send("Email and password are required");
  }

  try {
    const [user] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
    if (user.length === 0) {
      return res.status(400).send("Invalid email or password");
    }

    const existingUser = user[0];

    // Block login only if both email and phone are unverified
    if (existingUser.is_email_otp === 0 && existingUser.is_phone_otp === 0) {
      return res.status(401).send(
        "You must verify either your email or phone number to continue."
      );
    // }   else if (existingUser.is_email_otp === 0) {
    //   return res.status(401).send(
    //     "You must verify either your email  to continue."
    //   );
    // }    else if (existingUser.is_phone_otp === 0) {
    //   return res.status(401).send(
    //     "You must verify either your phone number to continue."
    //   );
    }

    // Verify the password
    const validPassword = await verifyPassword(password, existingUser.password);
    if (!validPassword) {
      return res.status(400).send("Invalid email or password");
    }

    // Generate and return JWT token
    const token = jwt.sign({ userId: existingUser.user_id }, SECRET_KEY, {
      expiresIn: "1h",
    });

    res.json({ token });
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).send("Internal server error");
  }
};


// Login user using phone and generate JWT token
exports.loginPhone = async (req, res) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    return res.status(400).send("Phone and password are required");
  }

  try {

    const formattedPhone = formatPhoneNumber(phone);
    if (!isValidPhoneNumber(formattedPhone)) {
      return res.status(400).send("Invalid phone number");
    }


    const [user] = await db.query("SELECT * FROM user WHERE phone = ?", [formattedPhone]);
    if (user.length === 0) {
      return res.status(400).send("Invalid phone or password");
    }

    const existingUser = user[0];

    // Block login only if both email and phone are unverified
    if (existingUser.is_email_otp === 0 && existingUser.is_phone_otp === 0) {
      return res.status(401).send(
        "You must verify either your email or phone number to continue."
      );
    }

    // Verify the password
    const validPassword = await verifyPassword(password, existingUser.password);
    if (!validPassword) {
      return res.status(400).send("Invalid phone or password");
    }

    // Generate and return JWT token
    const token = jwt.sign({ userId: existingUser.user_id }, SECRET_KEY, {
      expiresIn: "1h",
    });
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: existingUser.user_id,
        phone: existingUser.phone,
        email: existingUser.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).send("Internal server error");
  }
};



exports.verifyEmailOtp = async (req, res) => {
  const { email, otp } = req.body;

  try {
    if (!email || !otp) {
      return res.status(400).send("Email and OTP are required");
    }

    if (!validator.isEmail(email)) {
      return res.status(400).send("Invalid email format");
    }

    const [users] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
    if (users.length === 0) {
      return res.status(404).send("User not found");
    }

    const user = users[0];


      await db.query(
        "UPDATE user SET is_email_otp = 1, email_otp = NULL, email_otp_expiry = NULL WHERE email = ?",
        [email]
      );

      const token = jwt.sign({ userId: user.user_id }, SECRET_KEY, { expiresIn: "24h" });
      return res.send({
        message: "Email verified successfully.",
        token,
      });

  } catch (error) {
    console.error("Error during email OTP verification:", error);
    return res.status(500).send("Internal server error");
  }
};


exports.verifyPhoneOtp = async (req, res) => {
  const { phone, otp } = req.body;

  try {
    if (!phone || !otp) {
      return res.status(400).send("Phone number and OTP are required");
    }

    const formattedPhone = formatPhoneNumber(phone); // Your custom formatting
    if (!isValidPhoneNumber(formattedPhone)) {
      return res.status(400).send("Invalid phone number format");
    }

    const [users] = await db.query("SELECT * FROM user WHERE phone = ?", [formattedPhone]);
    if (users.length === 0) {
      return res.status(404).send("User not found");
    }

    const user = users[0];


      await db.query(
        "UPDATE user SET is_phone_otp = 1, phone_otp = NULL, phone_otp_expiry = NULL WHERE phone = ?",
        [formattedPhone]
      );

      const token = jwt.sign({ userId: user.user_id }, SECRET_KEY, { expiresIn: "24h" });
      return res.send({
        message: "Phone verified successfully.",
        token,
      });

  } catch (error) {
    console.error("Error during phone OTP verification:", error);
    return res.status(500).send("Internal server error");
  }
};

exports.generateEmailOtp = async (req, res) => {
  const { email } = req.body;

  try {
    const [user] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
    if (user.length === 0) {
      return res.status(404).send("User not found");
    }

    const emailOtp = generateOtp();
    const expiryTime = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now

    await db.query(
      "UPDATE user SET email_otp = ?, email_otp_expiry = ? WHERE email = ?",
      [emailOtp, expiryTime, email]
    );

    await sendOtp(email, null, emailOtp, "email");

    res.send("OTP sent to your email");
  } catch (error) {
    console.error("Error generating email OTP:", error);
    res.status(500).send("Internal server error");
  }
};


exports.generatePhoneOtp = async (req, res) => {
  const { phone } = req.body;

  try {
    const formattedPhone = formatPhoneNumber(phone); // Removes "+" and spaces

    const [user] = await db.query("SELECT * FROM user WHERE phone = ?", [formattedPhone]);
    if (user.length === 0) {
      return res.status(404).send("User not found");
    }

    const phoneOtp = generateOtp();
    const expiryTime = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await db.query(
      "UPDATE user SET phone_otp = ?, phone_otp_expiry = ? WHERE phone = ?",
      [phoneOtp, expiryTime, formattedPhone]
    );

    await sendOtp(null, formattedPhone, phoneOtp, "phone");

    res.send("OTP sent to your phone");
  } catch (error) {
    console.error("Error generating phone OTP:", error);
    res.status(500).send("Internal server error");
  }
};

exports.requestPasswordResetOtp = async (req, res) => {
  const { email } = req.body;
  if (!email || !validator.isEmail(email)) {
    return res.status(400).send("Valid email is required");
  }

  try {
    const [users] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
    if (users.length === 0) {
      return res.status(404).send("User not found");
    }

    const otp = generateOtp();
    const expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 دقائق

    await db.query(
      "UPDATE user SET email_otp = ?, email_otp_expiry = ? WHERE email = ?",
      [otp, expiry, email]
    );

    await sendOtp(email, null, otp, "email");

    return res.send({ message: "OTP sent to your email" });
  } catch (err) {
    console.error("Error requesting reset OTP:", err);
    return res.status(500).send("Internal server error");
  }
};

exports.verifyResetOtpAndResetPassword = async (req, res) => {
  const { email, new_password } = req.body;

  if (!email || !new_password) {
    return res.status(400).send("Email and new password are required");
  }

  if (!validator.isEmail(email)) {
    return res.status(400).send("Invalid email format");
  }

  if (
    !validator.isLength(new_password, { min: 8 }) ||
    !/\d/.test(new_password) ||
    !/[a-zA-Z]/.test(new_password) ||
    /\s/.test(new_password)
  ) {
    return res.status(400).send("Password must be at least 8 characters, contain numbers and letters, and have no spaces");
  }

  try {
    const [users] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
    if (users.length === 0) {
      return res.status(404).send("User not found");
    }

    const user = users[0];

    {
      const hashedPassword = await hashPassword(new_password);

      await db.query(
        "UPDATE user SET password = ? WHERE email = ?",
        [hashedPassword, email]
      );

      const token = jwt.sign({ userId: user.user_id }, SECRET_KEY, { expiresIn: "24h" });

      return res.send({
        message: "Password reset successful",
        token
      });
    }
      const hashedPassword = await hashPassword(new_password);

      await db.query(
        "UPDATE user SET password = ? WHERE email = ?",
        [hashedPassword, email]
      );

      const token = jwt.sign({ userId: user.user_id }, SECRET_KEY, { expiresIn: "24h" });

      return res.send({
        message: "Password reset successful",
        token
      });

  } catch (err) {
    console.error("Error verifying OTP for reset:", err);
    return res.status(500).send("Internal server error");
  }
};

exports.requestPhonePasswordResetOtp = async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).send("Phone number is required");

  const formattedPhone = formatPhoneNumber(phone);
  if (!isValidPhoneNumber(formattedPhone)) {
    return res.status(400).send("Invalid phone number format");
  }

  try {
    const [users] = await db.query("SELECT * FROM user WHERE phone = ?", [formattedPhone]);
    if (users.length === 0) {
      return res.status(404).send("User not found");
    }

    const otp = generateOtp();
    const expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 دقائق

    await db.query(
      "UPDATE user SET phone_otp = ?, phone_otp_expiry = ? WHERE phone = ?",
      [otp, expiry, formattedPhone]
    );

    await sendOtp(null, formattedPhone, otp, "phone");

    return res.send({ message: "OTP sent to your phone" });
  } catch (err) {
    console.error("Error requesting phone reset OTP:", err);
    return res.status(500).send("Internal server error");
  }
};

exports.verifyPhoneResetOtpAndResetPassword = async (req, res) => {
  const { phone, new_password } = req.body;

  if (!phone || !new_password) {
    return res.status(400).send("Phone number and new password are required");
  }

  const formattedPhone = formatPhoneNumber(phone);
  if (!isValidPhoneNumber(formattedPhone)) {
    return res.status(400).send("Invalid phone number format");
  }

  if (
    !validator.isLength(new_password, { min: 8 }) ||
    !/\d/.test(new_password) ||
    !/[a-zA-Z]/.test(new_password) ||
    /\s/.test(new_password)
  ) {
    return res.status(400).send("Password must be at least 8 characters, contain numbers and letters, and have no spaces");
  }

  try {
    const [users] = await db.query("SELECT * FROM user WHERE phone = ?", [formattedPhone]);
    if (users.length === 0) {
      return res.status(404).send("User not found");
    }

    const user = users[0];

    {
      const hashedPassword = await hashPassword(new_password);

      await db.query(
        "UPDATE user SET password = ? WHERE phone = ?",
        [hashedPassword, formattedPhone]
      );

      const token = jwt.sign({ userId: user.user_id }, SECRET_KEY, { expiresIn: "24h" });

      return res.send({
        message: "Password reset successful",
        token
      });
    }
      const hashedPassword = await hashPassword(new_password);

      await db.query(
        "UPDATE user SET password = ? WHERE phone = ?",
        [hashedPassword, formattedPhone]
      );

      const token = jwt.sign({ userId: user.user_id }, SECRET_KEY, { expiresIn: "24h" });

      return res.send({
        message: "Password reset successful",
        token
      });

  } catch (err) {
    console.error("Error verifying phone OTP for reset:", err);
    return res.status(500).send("Internal server error");
  }
};


// // Generate OTP for user email verification
// exports.generateOtp = async (req, res) => {
//   const { email } = req.body;
//   try {
//     // Validate email
//     const [user] = await db.query("SELECT * FROM user WHERE email = ?", [email]);
//     if (user.length === 0) {
//       return res.status(400).send("User not found");
//     }

//     const emailOtp = generateOtp();
//     await sendOtp(email, null, emailOtp, "email");

//     res.send("OTP sent to your email");
//   } catch (error) {
//     console.error("Error generating OTP:", error);
//     res.status(500).send("Internal server error");
//   }
// };

// // Verify OTP for email verification
// exports.verifyOtp = async (req, res) => {
//   const { email, otp } = req.body;

//   if (!email || !otp) {
//     return res.status(400).send("Email and OTP are required");
//   }

//   try {
//     const [user] = await db.promise().query("SELECT * FROM user WHERE email = ?", [email]);
//     if (user.length === 0) {
//       return res.status(400).send("User not found");
//     }

//     // Here, check OTP against the one stored in the database (this part should be implemented)
//     // If valid, update the user record, e.g., `user.is_email_verified = true`
//     res.send("OTP verified successfully");
//   } catch (error) {
//     console.error("Error verifying OTP:", error);
//     res.status(500).send("Internal server error");
//   }
// };
