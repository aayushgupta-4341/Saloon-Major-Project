const mongoose = require('mongoose');

const { Schema } = mongoose;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const text = (max, required = false) => ({ type: String, trim: true, maxlength: max, required });

const salonSchema = new Schema(
  {
    name: { ...text(100, true), minlength: 2 },
    type: { type: String, enum: ['UNISEX', 'MEN', 'WOMEN'], default: 'UNISEX' },
    about: text(300),
    phone: { type: String, required: true, match: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'] },
    address: {
      line1: text(150, true),
      area: text(60, true),
      city: text(60, true),
      state: text(60),
      pincode: { type: String, match: [/^\d{6}$/, 'Pincode must be 6 digits'] },
    },
    // GeoJSON order is [longitude, latitude]
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (v) => v.length === 2 && v[0] >= -180 && v[0] <= 180 && v[1] >= -90 && v[1] <= 90,
          message: 'coordinates must be [longitude, latitude]',
        },
      },
    },
    photos: { type: [String], default: [] },
    openingTime: { type: String, match: HHMM, default: '09:00' },
    closingTime: { type: String, match: HHMM, default: '21:00' },
    rating: {
      avg: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0, min: 0 },
    },
    status: { type: String, enum: ['AA', 'IA'], default: 'AA' }, // AA = active, IA = inactive (as in the spec doc)
  },
  { timestamps: true }
);

salonSchema.index({ location: '2dsphere' });
salonSchema.index({ status: 1, 'address.city': 1, 'address.area': 1 });

salonSchema.pre('validate', function checkHours() {
  if (this.openingTime >= this.closingTime) {
    this.invalidate('closingTime', 'Closing time must be after opening time');
  }
});

module.exports = mongoose.models.Salon || mongoose.model('Salon', salonSchema);
