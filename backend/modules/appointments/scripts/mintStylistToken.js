/**
 * There is no stylist login yet. This prints a 30-day stylist token for demos and testing.
 *   node modules/appointments/scripts/mintStylistToken.js <stylistId>
 * Reads JWT_SECRET from backend/.env (or backend/.env.sandbox when SANDBOX=1).
 * A stylist id is the _id from GET /api/stylists.  Never share the token or commit it.
 */
const path = require('path');
const jwt = require('jsonwebtoken');

const envFile = process.env.SANDBOX ? '.env.sandbox' : '.env';
require('dotenv').config({ path: path.join(__dirname, '..', '..', '..', envFile) });

const stylistId = process.argv[2];
if (!/^[a-f\d]{24}$/i.test(stylistId || '')) {
  console.error('Usage: node modules/appointments/scripts/mintStylistToken.js <24-character stylistId>');
  process.exit(1);
}
if (!process.env.JWT_SECRET) {
  console.error(`JWT_SECRET not found in ${envFile}`);
  process.exit(1);
}
console.log(jwt.sign({ role: 'stylist', stylistId }, process.env.JWT_SECRET, { expiresIn: '30d' }));
