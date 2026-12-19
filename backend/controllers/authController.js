
const Customer = require("../models/Customer");
const jwt = require("jsonwebtoken");

// Temporary OTP storage for development
const otpStore = new Map();

// Send OTP
const sendOTP = async (req, res) => {
  try {
    const { mobileNumber } = req.body;

    if (!/^[6-9]\d{9}$/.test(mobileNumber || "")) {
      return res.status(400).json({
        message: "Enter a valid 10-digit mobile number",
      });
    }

    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    otpStore.set(mobileNumber, {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
      verified: false,
    });

    console.log(`Development OTP for ${mobileNumber}: ${otp}`);

    return res.status(200).json({
      message: "OTP generated successfully",
      note: "Check backend terminal for development OTP",
    });
  } catch (error) {
    console.error("Send OTP error:", error.message);

    return res.status(500).json({
      message: "Unable to generate OTP",
    });
  }
};

// Verify OTP
const verifyOTP = async (req, res) => {
  try {
    const { mobileNumber, otp } = req.body;

    if (!/^[6-9]\d{9}$/.test(mobileNumber || "") || !otp) {
      return res.status(400).json({
        message: "Enter a valid mobile number and OTP",
      });
    }

    const storedOTP = otpStore.get(mobileNumber);

    if (!storedOTP) {
      return res.status(400).json({
        message: "Please request an OTP first",
      });
    }

    if (Date.now() > storedOTP.expiresAt) {
      otpStore.delete(mobileNumber);

      return res.status(400).json({
        message: "OTP has expired. Request a new OTP",
      });
    }

    if (storedOTP.verified) {
      return res.status(400).json({
        message: "OTP has already been verified",
      });
    }

    if (storedOTP.otp !== String(otp)) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    storedOTP.verified = true;

    const customer = await Customer.findOne({ mobileNumber });

    // Existing customer: Login
    if (customer) {
      if (customer.role !== "customer") {
        return res.status(403).json({
          message: "Customer access denied",
        });
      }

      const token = jwt.sign(
        { mobileNumber },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

      otpStore.delete(mobileNumber);

      return res.status(200).json({
        message: "Login successful",
        verified: true,
        isNewCustomer: false,
        token,
      });
    }

    // New customer: Continue to signup
    return res.status(200).json({
      message: "OTP verified. Please complete signup",
      verified: true,
      isNewCustomer: true,
    });

  } catch (error) {
    console.error("OTP verification error:", error.message);

    return res.status(500).json({
      message: "OTP verification failed",
    });
  }
};

// Customer Signup
const signup = async (req, res) => {
  try {
    const { name, mobileNumber, age, gender } = req.body;


    // Required field validation
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof mobileNumber !== "string" ||
      !mobileNumber.trim() ||
      age === undefined ||
      age === null ||
      age === "" ||
      gender === undefined ||
      gender === null ||
      gender === ""
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Mobile number validation
    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      return res.status(400).json({
        message: "Enter a valid 10-digit mobile number",
      });
    }

    // Name validation
    if (!/^[A-Za-z ]{3,40}$/.test(name.trim())) {
      return res.status(400).json({
        message: "Name must contain 3 to 40 letters",
      });
    }

    // Age validation
    if (
      !Number.isInteger(Number(age)) ||
      Number(age) < 1 ||
      Number(age) > 146
    ) {
      return res.status(400).json({
        message: "Age must be between 1 and 146",
      });
    }

    // Gender validation
    if (!["Male", "Female", "Other"].includes(gender)) {
      return res.status(400).json({
        message: "Please select a valid gender",
      });
    }

    // Check OTP verification
    const storedOTP = otpStore.get(mobileNumber);

    if (
      !storedOTP ||
      !storedOTP.verified ||
      Date.now() > storedOTP.expiresAt
    ) {
      return res.status(400).json({
        message: "Please verify your mobile number first",
      });
    }

    // Check existing customer
    const existingCustomer = await Customer.findOne({ mobileNumber });

    if (existingCustomer) {
      return res.status(409).json({
        message: "Customer already registered",
      });
    }

    // Create customer
    const customer = await Customer.create({
      name: name.trim(),
      mobileNumber,
      age: Number(age),
      gender,
      role: "customer",
      isVerified: true,
    });

    // Generate JWT
    const token = jwt.sign(
      { mobileNumber },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    otpStore.delete(mobileNumber);

    return res.status(201).json({
      message: "Customer registered successfully",
      customer,
      token,
    });

  } catch (error) {
    console.error("Signup error:", error.message);

    return res.status(500).json({
      message: "Signup failed",
    });
  }
};

// Export functions
module.exports = {
  sendOTP,
  verifyOTP,
  signup,
  otpStore,
};
