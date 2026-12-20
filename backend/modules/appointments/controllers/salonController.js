const salonService = require('../services/salonService');
const wrap = require('../utils/asyncHandler');

exports.list = wrap(async (req, res) => {
  res.json({ success: true, data: await salonService.list(req.valid.query) });
});

exports.getOne = wrap(async (req, res) => {
  res.json({ success: true, data: await salonService.getById(req.valid.params.id) });
});

exports.create = wrap(async (req, res) => {
  res.status(201).json({ success: true, data: await salonService.create(req.valid.body) });
});
