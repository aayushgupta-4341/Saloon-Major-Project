const router = require('express').Router();
const ctrl = require('../controllers/appointmentController');
const validate = require('../middleware/validate');
const { protect, allow } = require('../middleware/auth');
const v = require('../validators/schemas');

router.use(protect);

// Customer creates a request (the cart's "Proceed to Booking" calls this)
router.post('/', allow('customer'), validate({ body: v.createRequestBody }), ctrl.create);

// Static paths first, so ":id" never swallows them
router.get('/stylist/requests', allow('stylist'), validate({ query: v.stylistRequestsQuery }), ctrl.listStylistRequests);
router.get('/mine', allow('customer'), validate({ query: v.mineQuery }), ctrl.listMine);

router.get('/:id', allow('customer', 'stylist'), validate({ params: v.idParams }), ctrl.getOne);

// Stylist panel
router.patch('/:id/accept', allow('stylist'), validate({ params: v.idParams }), ctrl.accept);
router.patch('/:id/reject', allow('stylist'), validate({ params: v.idParams, body: v.rejectBody }), ctrl.reject);
router.patch('/:id/reschedule', allow('stylist'), validate({ params: v.idParams, body: v.rescheduleBody }), ctrl.reschedule);
router.patch('/:id/complete', allow('stylist'), validate({ params: v.idParams }), ctrl.complete);

// Customer response to a reschedule offer
router.patch('/:id/reschedule/confirm', allow('customer'), validate({ params: v.idParams }), ctrl.confirmReschedule);
router.patch('/:id/reschedule/decline', allow('customer'), validate({ params: v.idParams }), ctrl.declineReschedule);

module.exports = router;
