const express = require("express");

const router = express.Router();

const {
  getCategories,
  getSubcategories,
} = require("../controllers/categoryController");

// Get all categories
router.get("/", getCategories);

// Get subcategories by category ID
router.get("/:id/subcategories", getSubcategories);

module.exports = router;