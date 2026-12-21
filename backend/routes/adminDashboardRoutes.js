
const express = require("express");

const {
  getDashboardStats,
} = require("../controllers/adminDashboardController");

const {
  protectAdmin,
} = require("../middleware/adminAuthMiddleware");

const router = express.Router();

// Protected Admin dashboard endpoint
router.get("/", protectAdmin, getDashboardStats);

module.exports = router;
