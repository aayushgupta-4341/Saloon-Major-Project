const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true },
    passwordHash: { type: String, select: false },
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
    mobile: { type: String, required: true, unique: true },
    age: Number,
    gender: String,
    location: String,
    photo: String,
    role: { type: String, enum: ["customer", "stylist", "owner", "admin"], default: "customer" },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
