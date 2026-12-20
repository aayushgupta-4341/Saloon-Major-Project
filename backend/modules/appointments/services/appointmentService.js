const AppointmentRequest = require('../models/AppointmentRequest');
const Salon = require('../models/Salon');
const ApiError = require('../utils/ApiError');
const { fitsOpeningHours } = require('../utils/time');
const sm = require('./bookingStateMachine');

const { STATUS, ACTIONS } = sm;

const RESCHEDULE_TTL_MS = 24 * 60 * 60 * 1000; // customer has 24h to answer an offer
const MIN_LEAD_MS = 30 * 60 * 1000;            // offers must be >= 30 min in the future

const POPULATE = [
  { path: 'customer', select: 'name mobileNumber' },
  { path: 'stylist', select: 'name photo' },
  { path: 'salon', select: 'name phone address.area address.city openingTime closingTime' },
];

/* ---------- helpers ---------- */

// Every query is scoped to the caller: customers see only their bookings, stylists only theirs.
function ownerFilter(actor) {
  if (actor.role === 'customer') return { customer: actor.id };
  if (actor.role === 'stylist') {
    if (!actor.stylistId) throw new ApiError(403, 'Your login has no stylist profile', 'NO_STYLIST');
    return { stylist: actor.stylistId };
  }
  throw new ApiError(403, 'You are not allowed to do this', 'FORBIDDEN');
}

const invalidState = (status) =>
  new ApiError(409, `This request is already ${status.toLowerCase().replace(/_/g, ' ')}`, 'INVALID_STATE');

async function sweepExpired(scope) {
  const now = new Date();
  const expire = (note) => ({
    $set: { status: STATUS.EXPIRED, holdsSlot: false },
    $push: { statusHistory: { status: STATUS.EXPIRED, role: 'system', at: now, note } },
  });
  await Promise.all([
    AppointmentRequest.updateMany(
      { ...scope, status: STATUS.PENDING, scheduledAt: { $lt: now } },
      expire('Requested time passed without a response')
    ),
    AppointmentRequest.updateMany(
      { ...scope, status: STATUS.RESCHEDULE_PROPOSED, 'reschedule.expiresAt': { $lt: now } },
      expire('Reschedule offer expired')
    ),
  ]);
}

// Role check + ownership check + "is the booking in a state this action allows?"
async function begin(action, id, actor) {
  const rule = ACTIONS[action];
  if (actor.role !== rule.role) throw new ApiError(403, 'You are not allowed to do this', 'FORBIDDEN');
  const owner = ownerFilter(actor);
  await sweepExpired({ _id: id, ...owner });
  const doc = await AppointmentRequest.findOne({ _id: id, ...owner });
  if (!doc) throw new ApiError(404, 'Request not found', 'NOT_FOUND'); // also hides other people's bookings
  if (!rule.from.includes(doc.status)) throw invalidState(doc.status);
  return doc;
}

// Atomic compare-and-set: only succeeds if the status is still what we read.
async function transition(doc, action, actor, { set = {}, note, extraFilter = {} } = {}) {
  const rule = ACTIONS[action];
  const updated = await AppointmentRequest.findOneAndUpdate(
    { _id: doc._id, status: { $in: rule.from }, ...ownerFilter(actor), ...extraFilter },
    {
      $set: { ...set, status: rule.to, holdsSlot: sm.holdsSlot(rule.to) },
      $push: { statusHistory: { status: rule.to, role: actor.role, by: actor.id, at: new Date(), note } },
    },
    { new: true, runValidators: true }
  );
  if (!updated) {
    throw new ApiError(409, 'This request was just updated. Refresh and try again', 'STALE');
  }
  return updated.populate(POPULATE);
}

async function assertSlotFree({ stylist, start, end, excludeId }) {
  const clash = await AppointmentRequest.exists({
    _id: { $ne: excludeId },
    stylist,
    holdsSlot: true,
    scheduledAt: { $lt: end },
    endAt: { $gt: start },
  });
  if (clash) {
    throw new ApiError(409, 'This stylist already has an appointment in that time slot', 'SLOT_TAKEN');
  }
}

const addMinutes = (d, min) => new Date(d.getTime() + min * 60000);

async function paginate(filter, sort, page, limit, select = '-__v -statusHistory') {
  const [items, total] = await Promise.all([
    AppointmentRequest.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).select(select).populate(POPULATE).lean(),
    AppointmentRequest.countDocuments(filter),
  ]);
  return { items, page, limit, total, hasMore: page * limit < total };
}

/* ---------- stylist actions ---------- */

async function accept(id, actor) {
  const doc = await begin('accept', id, actor);
  if (doc.scheduledAt <= new Date()) {
    throw new ApiError(409, 'The requested time has already passed', 'TIME_PASSED');
  }
  await assertSlotFree({ stylist: doc.stylist, start: doc.scheduledAt, end: doc.endAt, excludeId: doc._id });
  return transition(doc, 'accept', actor, { note: 'Accepted by stylist' });
}

async function reject(id, actor, { reason }) {
  const doc = await begin('reject', id, actor);
  return transition(doc, 'reject', actor, { set: { rejectionReason: reason }, note: reason });
}

async function proposeReschedule(id, actor, { proposedAt, note }) {
  const doc = await begin('propose', id, actor);

  if (proposedAt.getTime() < Date.now() + MIN_LEAD_MS) {
    throw new ApiError(400, 'Pick a time at least 30 minutes from now', 'PAST_TIME');
  }
  if (proposedAt.getTime() === doc.scheduledAt.getTime()) {
    throw new ApiError(400, 'The new time is the same as the requested time', 'SAME_TIME');
  }
  const salon = doc.salon ? await Salon.findById(doc.salon).select('openingTime closingTime').lean() : null;
  if (salon && !fitsOpeningHours(proposedAt, doc.totalDurationMin, salon.openingTime, salon.closingTime)) {
    throw new ApiError(400, `The salon is open ${salon.openingTime} to ${salon.closingTime}. Pick a time inside those hours`, 'OUTSIDE_HOURS');
  }
  await assertSlotFree({
    stylist: doc.stylist,
    start: proposedAt,
    end: addMinutes(proposedAt, doc.totalDurationMin),
    excludeId: doc._id,
  });

  return transition(doc, 'propose', actor, {
    set: {
      reschedule: {
        proposedAt,
        previousAt: doc.scheduledAt,
        note,
        expiresAt: new Date(Date.now() + RESCHEDULE_TTL_MS),
      },
    },
    note: note || 'Reschedule offered',
  });
}

async function complete(id, actor) {
  const doc = await begin('complete', id, actor);
  return transition(doc, 'complete', actor, { note: 'Service completed' });
}

/* ---------- customer actions ---------- */

async function confirmReschedule(id, actor) {
  const doc = await begin('confirmReschedule', id, actor);
  const offer = doc.reschedule || {};
  if (!offer.proposedAt || offer.expiresAt < new Date()) {
    await sweepExpired({ _id: doc._id });
    throw new ApiError(410, 'This offer has expired. Contact the stylist for a new time', 'OFFER_EXPIRED');
  }
  const start = offer.proposedAt;
  const end = addMinutes(start, doc.totalDurationMin);
  await assertSlotFree({ stylist: doc.stylist, start, end, excludeId: doc._id });

  return transition(doc, 'confirmReschedule', actor, {
    set: { scheduledAt: start, endAt: end, 'reschedule.respondedAt': new Date() },
    extraFilter: { 'reschedule.proposedAt': start }, // fail if the offer changed since we read it
    note: 'Customer confirmed the new time',
  });
}

async function declineReschedule(id, actor) {
  const doc = await begin('declineReschedule', id, actor);
  return transition(doc, 'declineReschedule', actor, {
    set: { 'reschedule.respondedAt': new Date() },
    note: 'Customer declined the new time',
  });
}

// Integration point for the payment module (Prajwal). Not exposed as a route on purpose:
// call it server-side AFTER the payment is verified.
async function markPaid(id, actor, paymentStatus = 'PAID') {
  const doc = await begin('markPaid', id, actor);
  return transition(doc, 'markPaid', actor, { set: { paymentStatus }, note: `Payment: ${paymentStatus}` });
}

/* ---------- reads ---------- */

async function getOne(id, actor) {
  const owner = ownerFilter(actor);
  await sweepExpired({ _id: id, ...owner });
  const doc = await AppointmentRequest.findOne({ _id: id, ...owner }).select('-__v').populate(POPULATE).lean();
  if (!doc) throw new ApiError(404, 'Request not found', 'NOT_FOUND');
  return doc;
}

async function listForStylist(actor, { status, page, limit }) {
  const owner = ownerFilter(actor);
  await sweepExpired(owner);
  const sort = status === STATUS.PENDING ? { scheduledAt: 1 } : { updatedAt: -1 };
  return paginate({ ...owner, status }, sort, page, limit);
}

async function listForCustomer(actor, { bucket, page, limit }) {
  const owner = ownerFilter(actor);
  await sweepExpired(owner);
  const upcoming = bucket === 'upcoming';
  const statuses = upcoming ? sm.ACTIVE_STATUSES : sm.HISTORY_STATUSES;
  return paginate({ ...owner, status: { $in: statuses } }, { scheduledAt: upcoming ? 1 : -1 }, page, limit);
}

module.exports = {
  accept, reject, proposeReschedule, complete,
  confirmReschedule, declineReschedule, markPaid,
  getOne, listForStylist, listForCustomer,
};
