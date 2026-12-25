const svc = require('../services/appointmentService');
const wrap = require('../utils/asyncHandler');

const ok = (res, data) => res.json({ success: true, data });

exports.listStylistRequests = wrap(async (req, res) => ok(res, await svc.listForStylist(req.user, req.valid.query)));
exports.listMine = wrap(async (req, res) => ok(res, await svc.listForCustomer(req.user, req.valid.query)));
exports.getOne = wrap(async (req, res) => ok(res, await svc.getOne(req.valid.params.id, req.user)));

exports.create = wrap(async (req, res) => res.status(201).json({ success: true, data: await svc.createRequest(req.user, req.valid.body) }));

exports.accept = wrap(async (req, res) => ok(res, await svc.accept(req.valid.params.id, req.user)));
exports.reject = wrap(async (req, res) => ok(res, await svc.reject(req.valid.params.id, req.user, req.valid.body)));
exports.reschedule = wrap(async (req, res) =>
  ok(res, await svc.proposeReschedule(req.valid.params.id, req.user, req.valid.body)));
exports.complete = wrap(async (req, res) => ok(res, await svc.complete(req.valid.params.id, req.user)));

exports.confirmReschedule = wrap(async (req, res) =>
  ok(res, await svc.confirmReschedule(req.valid.params.id, req.user)));
exports.declineReschedule = wrap(async (req, res) =>
  ok(res, await svc.declineReschedule(req.valid.params.id, req.user)));
