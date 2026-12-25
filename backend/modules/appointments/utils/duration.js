/**
 * The team's Stylist.services store duration as text: "30 mins", "1 hour", "1 hr 30 mins", "90".
 * Returns whole minutes, or null if it cannot be understood.
 */
function parseDurationMinutes(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? Math.round(value) : null;
  if (typeof value !== 'string') return null;
  const text = value.trim().toLowerCase();
  if (/^\d+$/.test(text)) return Number(text);

  let minutes = 0;
  let matched = false;
  const hours = text.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\b/);
  if (hours) { minutes += Math.round(Number(hours[1]) * 60); matched = true; }
  const mins = text.match(/(\d+)\s*(?:minutes?|mins?|m)\b/);
  if (mins) { minutes += Number(mins[1]); matched = true; }
  return matched && minutes > 0 ? minutes : null;
}

module.exports = { parseDurationMinutes };
