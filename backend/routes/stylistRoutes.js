const express = require("express");
const router = express.Router();
const Stylist = require("../models/Stylist");

// GET Stylist List with Category, Subcategory and Salon Filter
router.get("/", async (req, res) => {
  try {
    const { category, subcategory, salonId } = req.query;

    const filter = {};

    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;
    if (salonId) filter.salonId = salonId;

    const stylists = await Stylist.find(filter);

    res.status(200).json({
      success: true,
      count: stylists.length,
      data: stylists,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// GET Stylist Details by ID
router.get("/:id", async (req, res) => {
  try {
    const stylist = await Stylist.findById(req.params.id);

    if (!stylist) {
      return res.status(404).json({
        success: false,
        message: "Stylist not found",
      });
    }

    res.status(200).json({
      success: true,
      data: stylist,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid stylist ID",
    });
  }
});

module.exports = router;
