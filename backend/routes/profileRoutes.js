
const express = require("express");
const router = express.Router();

const {
  getProfile,
  updateProfile
} = require("../controllers/profileController");

const {
  checkCustomerRole
} = require("../middleware/authMiddleware");

// View customer profile
router.get("/", checkCustomerRole, getProfile);

// Update customer profile
router.put("/", checkCustomerRole, updateProfile);

module.exports = router;
