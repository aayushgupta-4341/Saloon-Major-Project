const express = require("express");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();

const {
  sendOTP,
  verifyOTP,
  signup,
} = require("../controllers/authController");

// Send OTP rate limiter
const sendOTPLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "Too many OTP requests. Please try again after 15 minutes.",
  },
});

// Verify OTP rate limiter
const verifyOTPLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "Too many verification requests. Please try again later.",
  },
});

// Signup rate limiter
const signupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "Too many signup requests. Please try again later.",
  },
});

// Test route
router.get("/test", (req, res) => {
  res.send("Auth route is working!");
});

// Send OTP
router.post("/send-otp", sendOTPLimiter, sendOTP);

// Verify OTP
router.post("/verify-otp", verifyOTPLimiter, verifyOTP);

// Customer Signup
router.post("/signup", signupLimiter, signup);

module.exports = router;