const express = require("express");

const {
  adminLogin,
} = require("../controllers/adminAuthController");

const {
  protectAdmin,
} = require("../middleware/adminAuthMiddleware");

const router = express.Router();

// Admin login - Public route
router.post("/login", adminLogin);

// Get authenticated Admin profile - Protected route
router.get("/me", protectAdmin, (req, res) => {
  return res.status(200).json({
    message: "Admin profile fetched successfully",
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      isActive: req.admin.isActive,
      lastLogin: req.admin.lastLogin,
    },
  });
});

module.exports = router;