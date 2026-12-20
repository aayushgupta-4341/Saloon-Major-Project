const router = require('express').Router();
const ctrl = require('../controllers/salonController');
const validate = require('../middleware/validate');
const { protect, allow } = require('../middleware/auth');
const { idParams, salonListQuery, salonCreateBody } = require('../validators/schemas');

router.use(protect);
router.get('/', validate({ query: salonListQuery }), ctrl.list);
router.get('/:id', validate({ params: idParams }), ctrl.getOne);
router.post('/', allow('admin'), validate({ body: salonCreateBody }), ctrl.create);

module.exports = router;
