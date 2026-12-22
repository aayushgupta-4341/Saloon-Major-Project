const express = require("express");
const router = express.Router();
const Service = require("../models/Service");

// Get services by stylist
router.get("/", async (req, res) => {
  try {
    const { stylistId } = req.query;

    const filter = { status: "active" };

    if (stylistId) {
      filter.stylist = stylistId;
    }

    const services = await Service.find(filter);

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
