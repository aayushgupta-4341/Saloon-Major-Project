/**
 * Registers stand-in Customer / Stylist models ONLY if the team's real ones are not available yet
 * (Customer is on feature/auth, Stylist on feature/stylist-list-details; neither is in dev yet).
 * Fields mirror the teammates' schemas. Once their models exist this file does nothing.
 */
const path = require('path');
const mongoose = require('mongoose');

const { Schema } = mongoose;
const BACKEND_MODELS = path.join(__dirname, '..', '..', '..', 'models');

function ensure(name, file, definition) {
  if (mongoose.models[name]) return;
  try {
    require(path.join(BACKEND_MODELS, file));
  } catch {
    mongoose.model(name, new Schema(definition, { timestamps: true }));
  }
}

ensure('Customer', 'Customer.js', {
  name: String, mobileNumber: { type: String, unique: true }, age: Number, gender: String,
  location: String, role: { type: String, default: 'customer' }, isVerified: Boolean,
});
ensure('Stylist', 'Stylist.js', {
  name: String, role: String, experience: String, category: String, subcategory: String,
  specialization: [String], rating: Number, reviews: Number, about: String, photo: String,
  services: [{ name: String, price: Number, duration: String }],
});
