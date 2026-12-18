const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      enum: ["Men", "Women", "Children"],
      unique: true,
    },

    subcategories: {
      type: [String],
      required: true,
      enum: ["Hair Care", "Body Care"],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Category", categorySchema);