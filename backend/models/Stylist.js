
const mongoose = require("mongoose");

const stylistSchema = new mongoose.Schema(
  {
    // Team fields
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    salon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Salon",
    },

    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
    },

    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
      },
    ],

    languages: [String],
    country: String,
    offDays: [String],
    status: String,

    // Browse module fields
    name: {
      type: String,
      required: true,
    },

    role: String,

    experience: {
      type: mongoose.Schema.Types.Mixed,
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

    specialization: {
      type: mongoose.Schema.Types.Mixed,
    },

    rating: {
      type: Number,
      default: 0,
    },

    reviews: {
      type: Number,
      default: 0,
    },

    ratingAverage: {
      type: Number,
      default: 0,
    },

    ratingCount: {
      type: Number,
      default: 0,
    },

    about: String,
    photo: String,
    certifications: [String],

    professionalGallery: [String],

    gallery: [
      {
        image: String,
        title: String,
        likedBy: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
          },
        ],
      },
    ],

    services: [
      {
        name: String,
        price: Number,
        duration: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Stylist", stylistSchema);
