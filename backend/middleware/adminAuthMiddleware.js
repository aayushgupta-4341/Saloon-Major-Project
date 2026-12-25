const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

const protectAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check whether authentication token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Admin authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Authentication token is missing",
      });
    }

    // Check JWT configuration
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    // Verify JWT token
    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_SECRET,
        {
          algorithms: ["HS256"],
          audience: "rent-a-chair-admin",
          issuer: "rent-a-chair",
        }
      );
    } catch (error) {
      return res.status(401).json({
        message: "Invalid or expired Admin token",
      });
    }

    // Verify Admin role and token type
    if (
      decoded.role !== "admin" ||
      decoded.tokenType !== "admin"
    ) {
      return res.status(403).json({
        message: "Admin access denied",
      });
    }

    // Validate Admin ID
    if (!mongoose.isValidObjectId(decoded.adminId)) {
      return res.status(401).json({
        message: "Invalid Admin identity",
      });
    }

    // Find Admin account in database
    const admin = await Admin.findById(decoded.adminId);

    if (!admin) {
      return res.status(401).json({
        message: "Admin account not found",
      });
    }

    // Verify current account status
    if (admin.role !== "admin" || !admin.isActive) {
      return res.status(403).json({
        message: "Admin access denied",
      });
    }

    // Attach authenticated Admin to request
    req.admin = admin;

    next();

  } catch (error) {
    console.error(
      "Admin authentication failed:",
      error.message
    );

    return res.status(500).json({
      message: "Admin authentication failed",
    });
  }
};

module.exports = {
  protectAdmin,
};