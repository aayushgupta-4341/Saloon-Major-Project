const express = require('express');
const { protect, allow } = require('../appointments/middleware/auth');
const { markPaid } = require('../appointments/services/appointmentService');

const router = express.Router();
router.use(express.json());

const PAYMENT_STATUS = { NOW: 'PAID', ADVANCE: 'ADVANCE_PAID' };
router.post('/:appointmentId/pay', protect, allow('customer'), async (req, res, next) => {
  try {
    const paymentStatus = PAYMENT_STATUS[req.body && req.body.method];
    if (!paymentStatus) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION', message: 'method must be NOW or ADVANCE' } });
    }

    if (req.body.testOutcome === 'fail') {
      return res.status(402).json({ success: false, error: { code: 'PAYMENT_FAILED', message: 'Payment failed. Please try again.' } });
    }

    const actor = { id: req.user.id, role: 'customer' };
    const data = await markPaid(req.params.appointmentId, actor, paymentStatus);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.use((err, req, res, next) => {
  const status = err.statusCode || err.status || 500;
  res.status(status).json({ success: false, error: { code: err.code || 'ERROR', message: err.message || 'Something went wrong' } });
});

module.exports = router;