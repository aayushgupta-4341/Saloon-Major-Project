/**
 * SANDBOX / SEED ONLY. The shared server never loads this file.
 * Registers a stand-in Customer (feature/auth is not merged into dev yet) so the sandbox can log a customer in.
 * Stylist and Salon always come from the team's real model files.
 */
const path = require('path');
const mongoose = require('mongoose');

const MODELS = path.join(__dirname, '..', '..', '..', 'models');

function use(name, file, fallbackDefinition) {
  if (mongoose.models[name]) return;
  try {
    require(path.join(MODELS, file));
  } catch {
    if (!fallbackDefinition) throw new Error(`models/${file} is missing`);
    mongoose.model(name, new mongoose.Schema(fallbackDefinition, { timestamps: true }));
  }
}

use('Salon', 'Salon.js');
use('Stylist', 'Stylist.js');
use('Customer', 'Customer.js', {
  name: String,
  mobileNumber: { type: String, unique: true },
  age: Number,
  gender: String,
  location: String,
  role: { type: String, default: 'customer' },
  isVerified: Boolean,
});
