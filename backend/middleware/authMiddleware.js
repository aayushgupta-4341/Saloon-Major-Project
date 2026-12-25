
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");

// Verify JWT and check customer role
const checkCustomerRole = async (req, res, next) => {
  try {
    // Get token from request headers
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication token is required",
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find customer using token's mobile number
    const customer = await Customer.findOne({
      mobileNumber: decoded.mobileNumber,
    });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    // Check customer role
    if (customer.role !== "customer") {
      return res.status(403).json({
        message: "Access denied. Customer role required.",
      });
    }

    req.customer = customer;
    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token",
    });
  }
};

module.exports = {
  checkCustomerRole,
};
