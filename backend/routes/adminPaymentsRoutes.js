const express = require("express");

const router = express.Router();

const {
  getPayments,
} = require("../controllers/adminPaymentsController");

const {
  protectAdmin,
} = require("../middleware/adminAuthMiddleware");

// Fetch payment records - Admin only
router.get("/", protectAdmin, getPayments);

module.exports = router;