const mongoose = require("mongoose");

const stylistSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    profileImage: {
      type: String,
      default: "",
    },
    experience: {
      type: Number,
      default: 0,
    },
    specialization: {
      type: [String],
      default: [],
    },
    rating: {
      type: Number,
      default: 0,
    },
    bio: {
      type: String,
      default: "",
    },
    services: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
      },
    ],
    workPhotos: {
      type: [String],
      default: [],
    },
    certificates: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Stylist", stylistSchema);
