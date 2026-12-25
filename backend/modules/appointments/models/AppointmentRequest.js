/**
 * PROPOSED SHARED CONTRACT — Tushar owns the booking model.
 * This file is complete enough to run the whole accept/reschedule flow.
 * When Tushar's PR lands, keep these fields/indexes (or agree on equivalents):
 *   status, scheduledAt, endAt, holdsSlot, reschedule.*, statusHistory, rejectionReason
 */
const mongoose = require('mongoose');
const { STATUS, holdsSlot } = require('../services/bookingStateMachine');

const { Schema } = mongoose;

const serviceLine = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    durationMin: { type: Number, required: true, min: 5, max: 600 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const historyEntry = new Schema(
  {
    status: { type: String, enum: Object.values(STATUS), required: true },
    role: { type: String, enum: ['customer', 'stylist', 'admin', 'system'], required: true },
    by: { type: Schema.Types.ObjectId },
    at: { type: Date, required: true },
    note: { type: String, maxlength: 200 },
  },
  { _id: false }
);

const bookingSchema = new Schema(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
    stylist: { type: Schema.Types.ObjectId, ref: 'Stylist', required: true },
    salon: { type: Schema.Types.ObjectId, ref: 'Salon' }, // optional: Stylist has no salon link yet
    services: {
      type: [serviceLine],
      validate: [(v) => v.length > 0, 'Select at least one service'],
    },
    serviceAddress: { type: String, trim: true, maxlength: 200 },

    scheduledAt: { type: Date, required: true },
    endAt: { type: Date },                       // derived in pre-validate
    totalDurationMin: { type: Number, min: 5 },  // derived in pre-validate
    totalAmount: { type: Number, min: 0 },       // derived in pre-validate

    status: { type: String, enum: Object.values(STATUS), default: STATUS.PENDING },
    holdsSlot: { type: Boolean, default: false }, // true only for ACCEPTED / PAID
    paymentStatus: { type: String, enum: ['UNPAID', 'ADVANCE_PAID', 'PAID'], default: 'UNPAID' }, // Prajwal

    rejectionReason: { type: String, trim: true, maxlength: 200 },
    reschedule: {
      proposedAt: Date,
      previousAt: Date,
      note: { type: String, trim: true, maxlength: 200 },
      expiresAt: Date,
      respondedAt: Date,
    },
    statusHistory: { type: [historyEntry], default: [] },
  },
  { timestamps: true }
);

bookingSchema.pre('validate', function derive() {
  if (this.isModified('services') || this.isNew) {
    this.totalDurationMin = this.services.reduce((s, x) => s + x.durationMin, 0);
    this.totalAmount = this.services.reduce((s, x) => s + x.price, 0);
  }
  if (this.scheduledAt && this.totalDurationMin) {
    this.endAt = new Date(this.scheduledAt.getTime() + this.totalDurationMin * 60000);
  }
  this.holdsSlot = holdsSlot(this.status);
});

// Stylist inbox + overlap checks
bookingSchema.index({ stylist: 1, status: 1, scheduledAt: 1 });
// Customer history
bookingSchema.index({ customer: 1, status: 1, scheduledAt: -1 });
// Two confirmed bookings can never start at the same minute for one stylist (race-proof, atomic)
bookingSchema.index(
  { stylist: 1, scheduledAt: 1 },
  { unique: true, partialFilterExpression: { holdsSlot: true }, name: 'uniq_confirmed_slot' }
);

module.exports = mongoose.models.AppointmentRequest || mongoose.model('AppointmentRequest', bookingSchema);
