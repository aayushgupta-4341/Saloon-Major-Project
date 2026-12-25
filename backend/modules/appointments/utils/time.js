// Opening-hours checks are done in the salon's local time zone, not the server's.
const DEFAULT_TZ = 'Asia/Kolkata';

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

function minutesOfDay(date, tz = DEFAULT_TZ) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  return get('hour') * 60 + get('minute');
}

// True when [start, start + durationMin] fits inside open..close on the same day.
function fitsOpeningHours(start, durationMin, open, close, tz = DEFAULT_TZ) {
  const s = minutesOfDay(start, tz);
  return s >= toMinutes(open) && s + durationMin <= toMinutes(close);
}

module.exports = { fitsOpeningHours, minutesOfDay, DEFAULT_TZ };
