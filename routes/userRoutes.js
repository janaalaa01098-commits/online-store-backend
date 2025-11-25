// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const { register, login, loginEmail, loginPhone, generateOtp, verifyOtp, verifyEmailOtp, verifyPhoneOtp, generateEmailOtp, generatePhoneOtp, requestPasswordResetOtp, verifyResetOtpAndResetPassword,   requestPhonePasswordResetOtp, verifyPhoneResetOtpAndResetPassword } = require("../controllers/userAuthController"); // Import functions

// User routes
router.post("/register", register); // Register route

router.post("/login-email", loginEmail); // Login route
router.post("/login-phone", loginPhone); // Login route

router.post("/login", login); // Login route


router.post("/verify-email-otp", verifyEmailOtp);
router.post("/verify-phone-otp", verifyPhoneOtp);


router.post("/generate-email-otp", generateEmailOtp);
router.post("/generate-phone-otp", generatePhoneOtp);

// router.post("/generate-otp", generateOtp); // Generate OTP for user
// router.post("/verify-otp", verifyOtp); // Verify OTP

router.post("/reset-password/request-otp", requestPasswordResetOtp);
router.post("/reset-password/verify-otp", verifyResetOtpAndResetPassword);

router.post("/reset-password/request-phone-otp", requestPhonePasswordResetOtp);
router.post("/reset-password/verify-phone-otp", verifyPhoneResetOtpAndResetPassword);

module.exports = router;
