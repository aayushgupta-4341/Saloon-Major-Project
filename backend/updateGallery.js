const mongoose = require("mongoose");
const Stylist = require("./models/Stylist");

const updateGallery = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/salonDB");

    const priya = await Stylist.findOneAndUpdate(
      { name: "Priya" },
      {
        professionalGallery: [
          "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=500",
          "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500",
          "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=500",
        ],
      },
      { new: true },
    );

    console.log("Gallery updated:", priya);
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
};

updateGallery();
