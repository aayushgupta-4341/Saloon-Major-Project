/**
 * Single source of truth for the booking lifecycle. Pure functions, no DB.
 *
 *  PENDING ──accept──────────────► ACCEPTED ──markPaid──► PAID ──complete──► COMPLETED
 *     │                               ▲  └────complete──────────────────────►
 *     ├──reject──► REJECTED           │
 *     └──propose─► RESCHEDULE_PROPOSED┤
 *                     ├─confirm───────┘
 *                     └─decline──► CANCELLED
 *  (PENDING / RESCHEDULE_PROPOSED can also become EXPIRED automatically)
 */
const STATUS = Object.freeze({
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  RESCHEDULE_PROPOSED: 'RESCHEDULE_PROPOSED',
  CANCELLED: 'CANCELLED',
  PAID: 'PAID',
  COMPLETED: 'COMPLETED',
  EXPIRED: 'EXPIRED',
});

const ACTIONS = Object.freeze({
  accept:            { from: [STATUS.PENDING],                         to: STATUS.ACCEPTED,            role: 'stylist' },
  reject:            { from: [STATUS.PENDING],                         to: STATUS.REJECTED,            role: 'stylist' },
  propose:           { from: [STATUS.PENDING],                         to: STATUS.RESCHEDULE_PROPOSED, role: 'stylist' },
  confirmReschedule: { from: [STATUS.RESCHEDULE_PROPOSED],             to: STATUS.ACCEPTED,            role: 'customer' },
  declineReschedule: { from: [STATUS.RESCHEDULE_PROPOSED],             to: STATUS.CANCELLED,           role: 'customer' },
  markPaid:          { from: [STATUS.ACCEPTED],                        to: STATUS.PAID,                role: 'customer' }, // called by payment module only
  complete:          { from: [STATUS.ACCEPTED, STATUS.PAID],           to: STATUS.COMPLETED,           role: 'stylist' },
});

// Customer "Upcoming" tab vs "History" tab
const ACTIVE_STATUSES = Object.freeze([
  STATUS.PENDING, STATUS.RESCHEDULE_PROPOSED, STATUS.ACCEPTED, STATUS.PAID,
]);
const HISTORY_STATUSES = Object.freeze([
  STATUS.COMPLETED, STATUS.REJECTED, STATUS.CANCELLED, STATUS.EXPIRED,
]);

// Only confirmed bookings occupy the stylist's calendar.
const holdsSlot = (status) => status === STATUS.ACCEPTED || status === STATUS.PAID;

const canApply = (action, status, role) => {
  const rule = ACTIONS[action];
  return Boolean(rule) && rule.role === role && rule.from.includes(status);
};

module.exports = { STATUS, ACTIONS, ACTIVE_STATUSES, HISTORY_STATUSES, holdsSlot, canApply };
