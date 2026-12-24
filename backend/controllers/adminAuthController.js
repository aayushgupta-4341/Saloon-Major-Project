const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

// Admin Login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // Validate required fields
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // Validate email format
    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    // Validate password length
    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    // Find Admin account
    const admin = await Admin.findOne({
      email: normalizedEmail,
    }).select("+passwordHash");

    if (!admin) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      admin.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Check Admin role and account status
    if (admin.role !== "admin" || !admin.isActive) {
      return res.status(403).json({
        message: "Admin access denied",
      });
    }

    // Check JWT configuration
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    // Generate authentication token
    const token = jwt.sign(
      {
        adminId: admin._id.toString(),
        role: "admin",
        tokenType: "admin",
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "1h",
        audience: "rent-a-chair-admin",
        issuer: "rent-a-chair",
      }
    );

    // Update last login
    admin.lastLogin = new Date();

    await admin.save();

    // Successful response
    return res.status(200).json({
      message: "Admin login successful",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        lastLogin: admin.lastLogin,
      },
    });

  } catch (error) {
    console.error("Admin login failed:", error.message);

    return res.status(500).json({
      message: "Admin login failed. Please try again.",
    });
  }
};

module.exports = {
  adminLogin,
};