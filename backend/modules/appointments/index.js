/**
 * Appointment-request module (Yedu): create, accept, reject, reschedule, confirm, history.
 * Mounted in server.js with ONE line:
 *   app.use("/api/appointments", require("./modules/appointments"));
 * It registers the AppointmentRequest model (the shared booking model; the admin bookings API reads it),
 * and handles its own errors so other routes are unaffected.
 * It does NOT define Salon, Stylist or Customer: it uses the team's models by name.
 */
require('./models/AppointmentRequest');
const router = require('express').Router();
const { errorHandler } = require('./middleware/errorHandler');

router.use('/', require('./routes/appointmentRoutes'));
router.use(errorHandler);

module.exports = router;
