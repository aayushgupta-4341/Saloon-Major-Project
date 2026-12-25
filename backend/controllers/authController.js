const Customer = require("../models/Customer");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// Temporary OTP storage for local development
const otpStore = new Map();

const OTP_EXPIRY = 5 * 60 * 1000;
const RESEND_COOLDOWN = 30 * 1000;
const MAX_ATTEMPTS = 5;

const isValidMobile = (mobileNumber) => {
  return (
    typeof mobileNumber === "string" &&
    /^[6-9]\d{9}$/.test(mobileNumber)
  );
};

// Remove expired OTP records
const cleanupTimer = setInterval(() => {
  for (const [mobileNumber, record] of otpStore) {
    if (Date.now() >= record.expiresAt) {
      otpStore.delete(mobileNumber);
    }
  }
}, 60 * 1000);

cleanupTimer.unref();

// Generate customer login token
const generateLoginToken = (mobileNumber) => {
  return jwt.sign(
    { mobileNumber },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "1h",
    }
  );
};

// Send OTP
const sendOTP = async (req, res) => {
  try {
    const { mobileNumber } = req.body;

    if (!isValidMobile(mobileNumber)) {
      return res.status(400).json({
        message: "Enter a valid 10-digit mobile number",
      });
    }

    // Never use development OTP in production
    if (process.env.NODE_ENV === "production") {
      return res.status(503).json({
        message: "SMS OTP service is not configured",
      });
    }

    const existingOTP = otpStore.get(mobileNumber);

    if (
      existingOTP &&
      Date.now() - existingOTP.sentAt < RESEND_COOLDOWN
    ) {
      const remainingSeconds = Math.ceil(
        (RESEND_COOLDOWN -
          (Date.now() - existingOTP.sentAt)) / 1000
      );

      return res.status(429).json({
        message: `Please wait ${remainingSeconds} seconds before requesting another OTP`,
      });
    }

    // Secure four-digit OTP generation
    const otp = crypto.randomInt(1000, 10000).toString();

    otpStore.set(mobileNumber, {
      otp,
      sentAt: Date.now(),
      expiresAt: Date.now() + OTP_EXPIRY,
      attempts: 0,
      verified: false,
      signupId: null,
      signupInProgress: false,
    });

    // Local development only
    // Display OTP only in explicitly enabled local demo mode
const showDemoOTP =
  process.env.NODE_ENV !== "production" &&
  process.env.SHOW_DEMO_OTP === "true";

if (showDemoOTP) {
  return res.status(200).json({
    message: "OTP generated successfully",
    demoOTP: otp,
  });
}

otpStore.delete(mobileNumber);

return res.status(503).json({
  message: "OTP delivery service is not configured",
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

    if (process.env.NODE_ENV === "production") {
      return res.status(503).json({
        message: "SMS OTP service is not configured",
      });
    }

    if (
      !isValidMobile(mobileNumber) ||
      !/^\d{4}$/.test(String(otp ?? ""))
    ) {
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

    if (Date.now() >= storedOTP.expiresAt) {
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

    if (storedOTP.attempts >= MAX_ATTEMPTS) {
      return res.status(429).json({
        message: "Maximum OTP attempts reached. Request a new OTP",
      });
    }

    if (storedOTP.otp !== String(otp)) {
      storedOTP.attempts += 1;

      const remainingAttempts =
        MAX_ATTEMPTS - storedOTP.attempts;

      if (remainingAttempts === 0) {
        return res.status(429).json({
          message: "Maximum OTP attempts reached. Request a new OTP",
        });
      }

      return res.status(400).json({
        message: `Invalid OTP. ${remainingAttempts} attempts remaining`,
      });
    }

    storedOTP.verified = true;
    storedOTP.otp = null;

    const customer = await Customer.findOne({
      mobileNumber,
    });

    // Existing customer: Login
    if (customer) {
      if (customer.role !== "customer") {
        otpStore.delete(mobileNumber);

        return res.status(403).json({
          message: "Customer access denied",
        });
      }

      const token = generateLoginToken(mobileNumber);

      otpStore.delete(mobileNumber);

      return res.status(200).json({
        message: "Login successful",
        verified: true,
        isNewCustomer: false,
        token,
      });
    }

    // New customer: Generate secure signup token
    const signupId = crypto.randomUUID();

    storedOTP.signupId = signupId;
    storedOTP.expiresAt = Date.now() + OTP_EXPIRY;

    const signupToken = jwt.sign(
      {
        mobileNumber,
        purpose: "customer-signup",
        jti: signupId,
      },
      process.env.SIGNUP_TOKEN_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "5m",
      }
    );

    return res.status(200).json({
      message: "OTP verified. Please complete signup",
      verified: true,
      isNewCustomer: true,
      signupToken,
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
  let verifiedRecord = null;

  try {
    const {
      name,
      mobileNumber,
      age,
      gender,
      signupToken,
    } = req.body;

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
    if (!isValidMobile(mobileNumber)) {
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
      !["string", "number"].includes(typeof age) ||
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

    // Require signup verification token
    if (typeof signupToken !== "string" || !signupToken) {
      return res.status(401).json({
        message: "Please verify your mobile number first",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        signupToken,
        process.env.SIGNUP_TOKEN_SECRET,
        {
          algorithms: ["HS256"],
        }
      );
    } catch {
      return res.status(401).json({
        message: "Signup verification expired or invalid. Please verify OTP again",
      });
    }

    // Validate token purpose and mobile number
    if (
      decoded.purpose !== "customer-signup" ||
      decoded.mobileNumber !== mobileNumber
    ) {
      return res.status(403).json({
        message: "Invalid signup verification",
      });
    }

    const storedOTP = otpStore.get(mobileNumber);

    // Check verified OTP record
    if (
      !storedOTP ||
      !storedOTP.verified ||
      storedOTP.signupId !== decoded.jti ||
      Date.now() >= storedOTP.expiresAt
    ) {
      return res.status(401).json({
        message: "Please verify your mobile number again",
      });
    }

    // Prevent simultaneous signup requests
    if (storedOTP.signupInProgress) {
      return res.status(409).json({
        message: "Signup is already in progress",
      });
    }

    storedOTP.signupInProgress = true;
    verifiedRecord = storedOTP;

    // Check existing customer
    const existingCustomer = await Customer.findOne({
      mobileNumber,
    });

    if (existingCustomer) {
      otpStore.delete(mobileNumber);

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

    const token = generateLoginToken(mobileNumber);

    // Consume signup verification
    if (otpStore.get(mobileNumber) === storedOTP) {
      otpStore.delete(mobileNumber);
    }

    return res.status(201).json({
      message: "Customer registered successfully",
      customer,
      token,
    });

  } catch (error) {
    console.error("Signup error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Customer already registered",
      });
    }

    return res.status(500).json({
      message: "Signup failed",
    });

  } finally {
    if (verifiedRecord) {
      verifiedRecord.signupInProgress = false;
    }
  }
};

// Export functions
module.exports = {
  sendOTP,
  verifyOTP,
  signup,
  otpStore,
};