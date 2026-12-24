
const express = require("express");

const router = express.Router();

const {
  getCategories,
} = require("../controllers/adminCategoriesController");

const {
  protectAdmin,
} = require("../middleware/adminAuthMiddleware");

// Fetch categories - Admin only
router.get("/", protectAdmin, getCategories);

module.exports = router;
