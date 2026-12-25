const { z } = require('zod');
const { STATUS } = require('../services/bookingStateMachine');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const idParams = z.object({ id: objectId });
const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(50).default(10);

/* ---- appointment requests ---- */
// Customer sends WHICH services; price and duration are read from the stylist's own record on the server.
const createRequestBody = z
  .object({
    stylistId: objectId,
    salonId: objectId.optional(),
    services: z
      .array(z.object({ name: z.string().trim().min(1).max(100) }).strict())
      .min(1, 'Select at least one service')
      .max(10),
    scheduledAt: z
      .string()
      .datetime({ offset: true, message: 'Enter a valid date and time' })
      .transform((s) => new Date(s)),
    serviceAddress: z.string().trim().max(200).optional(),
  })
  .strict();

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
  idParams, createRequestBody, stylistRequestsQuery, mineQuery, rejectBody, rescheduleBody,
};
