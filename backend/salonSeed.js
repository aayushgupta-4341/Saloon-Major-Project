const mongoose = require("mongoose");
const Salon = require("./models/Salon");

const salons = [
  {
    name: "Glow Beauty Salon",
    address: "Anna Nagar, Chennai",
    phone: "9876543210",
    rating: 4.8,
    description: "Professional beauty and hair care services.",
    image: "",
  },
  {
    name: "Style Studio",
    address: "T Nagar, Chennai",
    phone: "9876543211",
    rating: 4.6,
    description: "Modern styling and grooming services.",
    image: "",
  },
  {
    name: "Elegant Beauty Lounge",
    address: "Velachery, Chennai",
    phone: "9876543212",
    rating: 4.7,
    description: "Premium beauty and bridal makeup services.",
    image: "",
  },
];

const seedSalons = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/salonDB");

    await Salon.deleteMany({});
    await Salon.insertMany(salons);

    console.log("Salon sample data inserted successfully!");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
};

seedSalons();
