const express = require("express");
const router = express.Router();
router.get("/test", (req, res) => {
  res.send("Salon route working");
});
const Salon = require("../models/Salon");

// Get all salons
router.get("/", async (req, res) => {
  try {
    const salons = await Salon.find();

    res.status(200).json({
      success: true,
      count: salons.length,
      data: salons,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get salon by ID
router.get("/:id", async (req, res) => {
  try {
    const salon = await Salon.findById(req.params.id);

    if (!salon) {
      return res.status(404).json({
        success: false,
        message: "Salon not found",
      });
    }

    res.status(200).json({
      success: true,
      data: salon,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
