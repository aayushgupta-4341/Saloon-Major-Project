
const express = require("express");
const router = express.Router();

const {
  sendOTP,
  verifyOTP,
  signup
} = require("../controllers/authController");

// Test route
router.get("/test", (req, res) => {
  res.send("Auth route is working!");
});

// Send OTP
router.post("/send-otp", sendOTP);

// Verify OTP
router.post("/verify-otp", verifyOTP);
// Customer Signup
router.post("/signup", signup);
module.exports = router;
