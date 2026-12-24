const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const Stylist = require("../models/Stylist");

require("../models/User");
require("../models/Salon");
require("../models/Category");

// GET Stylist List
router.get("/", async (req, res) => {
  try {
    const { category, salonId } = req.query;

    const filter = { status: "active" };

    if (category && mongoose.Types.ObjectId.isValid(category)) {
      filter.categories = category;
    }

    if (salonId && mongoose.Types.ObjectId.isValid(salonId)) {
      filter.salon = salonId;
    }

    const stylists = await Stylist.find(filter)
      .populate("user", "name mobile role")
      .populate("salon")
      .populate("categories")
      .lean();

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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid stylist ID",
      });
    }

    const stylist = await Stylist.findById(req.params.id)
      .populate("user", "name mobile role")
      .populate("salon")
      .populate("categories")
      .lean();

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
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
