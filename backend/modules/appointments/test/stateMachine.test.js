const test = require('node:test');
const assert = require('node:assert/strict');
const sm = require('../services/bookingStateMachine');
const { fitsOpeningHours } = require('../utils/time');

const { STATUS: S, canApply } = sm;

test('stylist can accept, reject or propose only from PENDING', () => {
  for (const a of ['accept', 'reject', 'propose']) {
    assert.ok(canApply(a, S.PENDING, 'stylist'), a);
    for (const s of [S.ACCEPTED, S.REJECTED, S.RESCHEDULE_PROPOSED, S.CANCELLED, S.COMPLETED, S.EXPIRED]) {
      assert.equal(canApply(a, s, 'stylist'), false, `${a} from ${s}`);
    }
  }
});

test('customer cannot perform stylist actions and vice versa', () => {
  assert.equal(canApply('accept', S.PENDING, 'customer'), false);
  assert.equal(canApply('confirmReschedule', S.RESCHEDULE_PROPOSED, 'stylist'), false);
});

test('customer answers a reschedule offer only while it is open', () => {
  assert.ok(canApply('confirmReschedule', S.RESCHEDULE_PROPOSED, 'customer'));
  assert.ok(canApply('declineReschedule', S.RESCHEDULE_PROPOSED, 'customer'));
  assert.equal(canApply('confirmReschedule', S.PENDING, 'customer'), false);
  assert.equal(canApply('confirmReschedule', S.EXPIRED, 'customer'), false);
});

test('terminal states accept no actions', () => {
  for (const s of sm.HISTORY_STATUSES) {
    for (const a of Object.keys(sm.ACTIONS)) {
      for (const role of ['customer', 'stylist']) assert.equal(canApply(a, s, role), false, `${a}/${s}/${role}`);
    }
  }
});

test('only ACCEPTED and PAID hold a calendar slot', () => {
  assert.equal(sm.holdsSlot(S.ACCEPTED), true);
  assert.equal(sm.holdsSlot(S.PAID), true);
  for (const s of [S.PENDING, S.REJECTED, S.RESCHEDULE_PROPOSED, S.CANCELLED, S.COMPLETED, S.EXPIRED]) {
    assert.equal(sm.holdsSlot(s), false, s);
  }
});

test('every status is either active or history', () => {
  const all = Object.values(S).sort();
  assert.deepEqual([...sm.ACTIVE_STATUSES, ...sm.HISTORY_STATUSES].sort(), all);
});

test('opening hours are checked in IST', () => {
  const at = (iso) => new Date(iso);
  // 05:30Z = 11:00 IST
  assert.equal(fitsOpeningHours(at('2026-12-21T05:30:00Z'), 60, '09:00', '21:00'), true);
  // 03:00Z = 08:30 IST (before opening)
  assert.equal(fitsOpeningHours(at('2026-12-21T03:00:00Z'), 30, '09:00', '21:00'), false);
  // 15:00Z = 20:30 IST, 60 min runs past closing
  assert.equal(fitsOpeningHours(at('2026-12-21T15:00:00Z'), 60, '09:00', '21:00'), false);
  // exactly ends at closing
  assert.equal(fitsOpeningHours(at('2026-12-21T14:30:00Z'), 30, '09:00', '21:00'), true);
});

test('team duration strings become minutes', () => {
  const { parseDurationMinutes: p } = require('../utils/duration');
  assert.equal(p('30 mins'), 30);
  assert.equal(p('1 hour'), 60);
  assert.equal(p('1 hr 30 mins'), 90);
  assert.equal(p('2 hours'), 120);
  assert.equal(p('45'), 45);
  assert.equal(p(50), 50);
  assert.equal(p('soon'), null);
  assert.equal(p(''), null);
  assert.equal(p(undefined), null);
});
