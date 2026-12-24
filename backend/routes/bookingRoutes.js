
const express = require("express");
const router = express.Router();

const {
  createBooking,
  updateBookingStatus,
} = require("../controllers/bookingController");

// Create Booking
router.post("/", createBooking);

// Update Booking Status
router.patch("/:id/status", updateBookingStatus);

module.exports = router;
