
const express = require("express");

const {
  getBookings,
} = require("../controllers/adminBookingsController");

const {
  protectAdmin,
} = require("../middleware/adminAuthMiddleware");

const router = express.Router();

// GET /api/admin/bookings
// Only authenticated administrators can access bookings
router.get("/", protectAdmin, getBookings);

module.exports = router;
