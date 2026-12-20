const { z } = require('zod');
const { STATUS } = require('../services/bookingStateMachine');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const idParams = z.object({ id: objectId });
const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(50).default(10);

/* ---- salons ---- */
const salonListQuery = z
  .object({
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    radiusKm: z.coerce.number().min(0.5).max(100).default(15),
    city: z.string().trim().min(1).max(60).optional(),
    area: z.string().trim().min(1).max(60).optional(),
    type: z.enum(['UNISEX', 'MEN', 'WOMEN']).optional(),
    q: z.string().trim().min(1).max(50).optional(),
    page,
    limit,
  })
  .refine((v) => (v.lat === undefined) === (v.lng === undefined), {
    message: 'Send both lat and lng',
    path: ['lat'],
  });

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM (24-hour)');
const salonCreateBody = z
  .object({
    name: z.string().trim().min(2).max(100),
    type: z.enum(['UNISEX', 'MEN', 'WOMEN']).default('UNISEX'),
    about: z.string().trim().max(300).optional(),
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
    address: z.object({
      line1: z.string().trim().min(1).max(150),
      area: z.string().trim().min(1).max(60),
      city: z.string().trim().min(1).max(60),
      state: z.string().trim().max(60).optional(),
      pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits').optional(),
    }),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    photos: z.array(z.string().url()).max(10).default([]),
    openingTime: hhmm.default('09:00'),
    closingTime: hhmm.default('21:00'),
  })
  .strict();

/* ---- appointments ---- */
const stylistRequestsQuery = z.object({
  status: z.enum(Object.values(STATUS)).default(STATUS.PENDING),
  page,
  limit,
});
const mineQuery = z.object({
  bucket: z.enum(['upcoming', 'history']).default('upcoming'),
  page,
  limit,
});
const rejectBody = z
  .object({ reason: z.string().trim().min(3, 'Give a short reason (3+ characters)').max(200) })
  .strict();
const rescheduleBody = z
  .object({
    proposedAt: z
      .string()
      .datetime({ offset: true, message: 'Enter a valid date and time' })
      .transform((s) => new Date(s)),
    note: z.string().trim().max(200).optional(),
  })
  .strict();

module.exports = {
  idParams, salonListQuery, salonCreateBody,
  stylistRequestsQuery, mineQuery, rejectBody, rescheduleBody,
};
