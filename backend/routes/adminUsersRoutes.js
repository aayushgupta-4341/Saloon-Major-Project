
const express = require("express");

const {
  getUsers,
} = require("../controllers/adminUsersController");

const {
  protectAdmin,
} = require("../middleware/adminAuthMiddleware");

const router = express.Router();

// Protected Admin User Management API
router.get("/", protectAdmin, getUsers);

module.exports = router;
