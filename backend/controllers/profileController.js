
const Customer = require("../models/Customer");

// View Customer Profile
const getProfile = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer._id)
      .select("-__v");

    return res.status(200).json({
      message: "Profile fetched successfully",
      customer,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch profile",
    });
  }
};

// Update Customer Profile
const updateProfile = async (req, res) => {
  try {
    const { name, age, gender, location } = req.body;
    const customer = req.customer;

    // Validate name
    if (
      name !== undefined &&
      (typeof name !== "string" ||
        !/^[A-Za-z ]{3,40}$/.test(name.trim()))
    ) {
      return res.status(400).json({
        message: "Name must contain 3 to 40 letters",
      });
    }

    // Validate age
    if (
      age !== undefined &&
      (!Number.isInteger(Number(age)) ||
        Number(age) < 1 ||
        Number(age) > 146)
    ) {
      return res.status(400).json({
        message: "Age must be between 1 and 146",
      });
    }

    // Validate gender
    if (
      gender !== undefined &&
      !["Male", "Female", "Other"].includes(gender)
    ) {
      return res.status(400).json({
        message: "Please select a valid gender",
      });
    }

    // Validate location
    if (
      location !== undefined &&
      (typeof location !== "string" ||
        location.trim().length > 100)
    ) {
      return res.status(400).json({
        message: "Location cannot exceed 100 characters",
      });
    }

    if (name !== undefined) customer.name = name.trim();
    if (age !== undefined) customer.age = Number(age);
    if (gender !== undefined) customer.gender = gender;
    if (location !== undefined) customer.location = location.trim();

    await customer.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      customer,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to update profile",
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
