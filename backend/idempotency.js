const crypto = require("crypto");
const mongoose = require("mongoose");

// Same Idempotency-Key wali request dobara aaye to kaam dobara nahi hota.
// Record database me hai, isliye kai servers par bhi chalta hai.
const Record = mongoose.model("IdempotencyRecord", new mongoose.Schema({
  _id: String,
  status: Number,
  body: mongoose.Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now, expires: 86400 },
}));

module.exports = async (req, res, next) => {
  const key = req.get("Idempotency-Key");
  if (!key || req.path.startsWith("/auth") || !["POST", "PATCH", "PUT"].includes(req.method)) return next();
  const id = crypto.createHash("sha256")
    .update([req.get("authorization") || req.get("cookie"), req.method, req.originalUrl, key, JSON.stringify(req.body)].join("|"))
    .digest("hex");
  try {
    await Record.create({ _id: id });
  } catch (error) {
    if (error.code !== 11000) return next(error);
    const old = await Record.findById(id).lean();
    if (old?.status) return res.status(old.status).json(old.body);
    return res.status(409).json({ message: "Request already in progress" });
  }
  const send = res.json.bind(res);
  res.json = (body) => {
    const save = res.statusCode < 500
      ? Record.updateOne({ _id: id }, { status: res.statusCode, body: JSON.parse(JSON.stringify(body)) })
      : Record.deleteOne({ _id: id });
    save.catch(() => {});
    return send(body);
  };
  next();
};
