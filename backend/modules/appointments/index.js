/**
 * Salon + appointment-request module (Yedu).
 * Mount in the shared server with ONE line:   app.use('/api', require('./modules/appointments'));
 * It serves /api/salons and /api/appointments and handles its own errors,
 * so nothing in anyone else's routes or error handling is affected.
 */
require('./models/_stubs');
const router = require('express').Router();
const { errorHandler } = require('./middleware/errorHandler');

router.use('/salons', require('./routes/salonRoutes'));
router.use('/appointments', require('./routes/appointmentRoutes'));
router.use(errorHandler);

module.exports = router;
