const mongoose = require("mongoose");

const stylistSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    role: String,
    experience: String,

    // Optional Salon Reference
    salonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Salon",
      required: false,
    },

    // Optional Phone Number
    phone: {
      type: String,
      required: false,
    },

    category: {
      type: String,
      enum: ["Men", "Women", "Children"],
      required: true,
    },

    subcategory: {
      type: String,
      enum: ["Hair Care", "Body Care"],
      required: true,
    },

    specialization: [String],
    rating: {
      type: Number,
      default: 0,
    },
    reviews: {
      type: Number,
      default: 0,
    },
    about: String,
    photo: String,
    certifications: [String],
    professionalGallery: [String],
    services: [
      {
        name: String,
        price: Number,
        duration: String,
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Stylist", stylistSchema);
