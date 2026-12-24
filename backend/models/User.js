const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: String,
    mobile: String,
    role: String,
    status: String,
    isVerified: Boolean,
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
