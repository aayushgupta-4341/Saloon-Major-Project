require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Stylist = require("./models/Stylist");
const Service = require("./models/Service");
const { services, stylists } = require("./data/sampleData");

const seedData = async () => {
  try {
    await connectDB();

    const createdServices = await Service.insertMany(services);

    const createdStylists = stylists.map((stylist, index) => ({
      ...stylist,
      services: [createdServices[index % createdServices.length]._id],
    }));

    await Stylist.insertMany(createdStylists);

    console.log("Sample data inserted successfully!");
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedData();
