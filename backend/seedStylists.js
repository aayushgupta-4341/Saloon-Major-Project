require("dotenv").config();

const mongoose = require("mongoose");
const Stylist = require("./models/Stylist");
const stylistData = require("./data/stylistData");

const seedStylists = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const existingStylists = await Stylist.countDocuments();

    if (existingStylists > 0) {
      console.log("Stylist data already exists. No new data inserted.");
    } else {
      await Stylist.insertMany(stylistData);
      console.log("Sample Stylist Data Inserted Successfully!");
    }

    await mongoose.connection.close();
  } catch (error) {
    console.log("Error:", error.message);
    await mongoose.connection.close();
    process.exitCode = 1;
  }
};

seedStylists();