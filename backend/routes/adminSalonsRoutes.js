
const express = require("express");

const {
  getSalons,
} = require("../controllers/adminSalonsController");

const {
  protectAdmin,
} = require("../middleware/adminAuthMiddleware");

const router = express.Router();

// Fetch salons - Admin access only
router.get("/", protectAdmin, getSalons);

module.exports = router;
