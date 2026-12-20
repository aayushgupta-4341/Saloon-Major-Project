require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Stylist = require("./models/Stylist");
const { stylists } = require("./data/sampleData");

const seedData = async () => {
  try {
    await connectDB();

    await Stylist.deleteMany({});
    await Stylist.insertMany(stylists);

    console.log("Stylist sample data inserted successfully!");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedData();
