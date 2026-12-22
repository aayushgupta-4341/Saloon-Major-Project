const express = require("express");
const router = express.Router();

const {
  createBooking,
} = require("../controllers/bookingController");

// Create Booking API
router.post("/", createBooking);

module.exports = router;
