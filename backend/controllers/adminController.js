const mongoose = require("mongoose");
const argon2 = require("argon2");
const Company = require("../models/Company");
const Salon = require("../models/Salon");
const User = require("../models/User");
const Category = require("../models/Category");
const Branch = require("../models/Branch");
const Stylist = require("../models/Stylist");
const Appointment = require("../models/Appointment");
const Payment = require("../models/Payment");
const appointmentController = require("./appointmentController");
const { notify } = require("../utils/helpers");
const { ok, fail } = require("../utils/response");

// Company admin ko sirf apni company ka data. Super admin (bina company) ko sab.
const salonFilter = (req) => (req.user.company ? { company: req.user.company } : {});

async function bookingFilter(req) {
  if (!req.user.company) return {};
  return { salon: { $in: await Salon.find(salonFilter(req)).distinct("_id") } };
}

async function userFilter(req) {
  if (!req.user.company) return {};
  const salons = await Salon.find(salonFilter(req)).select("owner");
  const ids = salons.map((s) => s._id);
  const customers = await Appointment.find({ salon: { $in: ids } }).distinct("customer");
  const stylists = await Stylist.find({ salon: { $in: ids } }).distinct("user");
  return { _id: { $in: [...customers, ...stylists, ...salons.map((s) => s.owner), req.user._id] } };
}

exports.getSalons = async (req, res) => {
  const salons = await Salon.find(salonFilter(req)).sort({ createdAt: -1 }).populate("owner", "name mobile");
  const ids = salons.map((s) => s._id);
  const branches = await Branch.find({ salon: { $in: ids } }).select("salon");
  const stylists = await Stylist.find({ salon: { $in: ids } }).select("salon");
  const count = (list, salon) => list.filter((item) => String(item.salon) === String(salon._id)).length;

  ok(res, salons.map((salon) => ({ ...salon.toObject(), branchCount: count(branches, salon), stylistCount: count(stylists, salon) })));
};

exports.setSalonStatus = async (req, res) => {
  const { status } = req.body;
  if (!["approved", "suspended"].includes(status)) return fail(res, 400, "Status must be approved or suspended");
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "Salon not found");
  const salon = await Salon.findOneAndUpdate({ _id: req.params.id, ...salonFilter(req) }, { status }, { new: true }).populate("owner", "name mobile");
  if (!salon) return fail(res, 404, "Salon not found");
  ok(res, salon, "Salon updated");
};

exports.getUsers = async (req, res) => {
  ok(res, await User.find(await userFilter(req)).sort({ createdAt: -1 }).limit(200));
};

exports.setUserStatus = async (req, res) => {
  if (req.user.company) return fail(res, 403, "Only the super admin can change users");
  const { status } = req.body;
  if (!["active", "suspended"].includes(status)) return fail(res, 400, "Status must be active or suspended");
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "User not found");
  if (String(req.params.id) === String(req.user._id)) return fail(res, 400, "You cannot suspend your own account");
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!user) return fail(res, 404, "User not found");
  ok(res, user, "User updated");
};

// parentId is optional. With it we create a sub category.
exports.addCategory = async (req, res) => {
  if (req.user.company) return fail(res, 403, "Only the super admin can add categories");
  const { name, parentId } = req.body;
  if (!name || !name.trim()) return fail(res, 400, "Please enter the category name");

  let parent = null;
  if (parentId) {
    parent = mongoose.isValidObjectId(parentId) ? await Category.findOne({ _id: parentId, parent: null }) : null;
    if (!parent) return fail(res, 400, "Main category not found");
  }
  const slug = (parent ? parent.slug + "-" : "") + name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (await Category.findOne({ slug })) return fail(res, 409, "This category already exists");

  const category = await Category.create({ name: name.trim(), slug, parent: parent ? parent._id : null });
  ok(res, category, "Category added", 201);
};

// ---------- bookings: overview and status management ----------
// What the admin may change. Paid bookings cannot be cancelled here because the refund rule is not decided.
const ADMIN_CHANGES = {
  REQUESTED: ["ACCEPTED", "REJECTED", "CANCELLED"],
  RESCHEDULE_PROPOSED: ["CANCELLED"],
  ACCEPTED: ["CANCELLED"],
  CONFIRMED: ["COMPLETED"],
};

exports.getBookings = async (req, res) => {
  const filter = await bookingFilter(req);
  if (req.query.status) filter.status = req.query.status;
  const bookings = await Appointment.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .populate({ path: "stylist", select: "user", populate: { path: "user", select: "name" } })
    .populate("customer", "name mobile")
    .populate("salon", "name")
    .populate("branch", "area");
  ok(res, bookings.map((b) => ({ ...b.toObject(), allowedChanges: ADMIN_CHANGES[b.status] || [] })));
};

exports.setBookingStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "Booking not found");
  const booking = await Appointment.findOne({ _id: req.params.id, ...(await bookingFilter(req)) });
  if (!booking) return fail(res, 404, "Booking not found");

  const { status } = req.body;
  if (!(ADMIN_CHANGES[booking.status] || []).includes(status)) {
    return fail(res, 409, "This booking cannot be changed from " + booking.status + " to " + status);
  }
  if (status === "ACCEPTED" && !(await appointmentController.isStylistFree(booking.stylist, booking.date, booking.startMinutes, booking.endMinutes, booking._id))) {
    return fail(res, 409, "This time slot is no longer available");
  }

  booking.status = status;
  await booking.save();
  await notify(booking.customer, "Booking " + status.toLowerCase(), "The admin changed your booking status to " + status.toLowerCase() + ".");
  ok(res, booking, "Booking updated");
};

// ---------- payment overview ----------
async function paymentFilter(req) {
  if (!req.user.company) return {};
  return { appointment: { $in: await Appointment.find(await bookingFilter(req)).distinct("_id") } };
}
exports.getPayments = async (req, res) => {
  const payments = await Payment.find({ status: { $ne: "created" }, ...(await paymentFilter(req)) })
    .sort({ createdAt: -1 })
    .limit(200)
    .populate("customer", "name mobile")
    .populate({ path: "appointment", select: "date stylist", populate: { path: "stylist", select: "user", populate: { path: "user", select: "name" } } });

  const paid = payments.filter((p) => p.status === "paid");
  ok(res, {
    totalPaid: paid.reduce((sum, p) => sum + p.amount, 0),
    paidCount: paid.length,
    failedCount: payments.filter((p) => p.status === "failed").length,
    refundPendingCount: payments.filter((p) => p.status === "refund_pending").length,
    payments,
  });
};

exports.getStats = async (req, res) => {
  const [mySalons, myBookings, myUsers, myPayments] = [salonFilter(req), await bookingFilter(req), await userFilter(req), await paymentFilter(req)];
  const company = req.user.company ? await Company.findById(req.user.company) : null;
  const [users, salons, bookings, categories, payments, recent, pending] = await Promise.all([
    User.find(myUsers).select("role isVerified"),
    Salon.find(mySalons).select("status"),
    Appointment.find(myBookings).select("status paymentStatus remainingAmount createdAt"),
    Category.find().select("parent"),
    Payment.find({ status: "paid", ...myPayments }).select("amount"),
    Appointment.find(myBookings).sort({ createdAt: -1 }).limit(5).populate("customer", "name").populate("salon", "name"),
    Salon.find({ status: "pending", ...mySalons }).limit(5).select("name city createdAt"),
  ]);
  const count = (list, test) => list.filter(test).length;
  // pichhle 7 din ki bookings
  const week = [...Array(7)].map((_, i) => {
    const day = new Date(Date.now() - (6 - i) * 86400000).toDateString();
    return { day: day.slice(0, 3), total: count(bookings, (b) => b.createdAt.toDateString() === day) };
  });
  ok(res, {
    isSuper: !req.user.company,
    companyName: company?.name,
    users: { "Total Users": users.length, Customers: count(users, (u) => u.role === "customer"), Verified: count(users, (u) => u.isVerified), Unverified: count(users, (u) => !u.isVerified) },
    salons: { "Total Salons": salons.length, Active: count(salons, (s) => s.status === "approved"), "Pending Approvals": count(salons, (s) => s.status === "pending"), Suspended: count(salons, (s) => s.status === "suspended") },
    bookings: { "Total Bookings": bookings.length, Pending: count(bookings, (b) => b.status === "REQUESTED"), Accepted: count(bookings, (b) => ["ACCEPTED", "CONFIRMED"].includes(b.status)), Completed: count(bookings, (b) => b.status === "COMPLETED") },
    categories: { Categories: count(categories, (c) => !c.parent), Subcategories: count(categories, (c) => c.parent) },
    payments: {
      "Payment Records": payments.length,
      "Total Collected": "Rs " + payments.reduce((sum, p) => sum + p.amount, 0),
      Outstanding: "Rs " + bookings.filter((b) => b.paymentStatus === "ADVANCE_PAID").reduce((sum, b) => sum + b.remainingAmount, 0),
      "Fully Paid": count(bookings, (b) => b.paymentStatus === "PAID"),
      "Advance Paid": count(bookings, (b) => b.paymentStatus === "ADVANCE_PAID"),
      Unpaid: count(bookings, (b) => b.paymentStatus === "UNPAID"),
    },
    week,
    recent,
    pending,
  });
};

// ---------- companies (sirf super admin) ----------
exports.superOnly = (req, res, next) => (req.user.company ? fail(res, 403, "Only the super admin can do this") : next());

exports.getCompanies = async (req, res) => {
  const [companies, admins] = await Promise.all([
    Company.find().sort({ name: 1 }),
    User.find({ role: "admin", company: { $ne: null } }).select("company email"),
  ]);
  ok(res, companies.map((c) => ({ ...c.toObject(), admins: admins.filter((a) => String(a.company) === String(c._id)).map((a) => a.email) })));
};

// Company banao (ya purani me) aur uska admin jodo
exports.addCompanyAdmin = async (req, res) => {
  const { companyName, adminName, email, mobile, password } = req.body;
  const all = [companyName, adminName, email, mobile, password];
  if (!all.every((v) => typeof v === "string" && v.trim())) return fail(res, 400, "Please fill all fields");
  if (!/^\d{10}$/.test(mobile)) return fail(res, 400, "Mobile number should have 10 digits");
  if (password.length < 8) return fail(res, 400, "Password should have at least 8 characters");
  if (await User.findOne({ $or: [{ mobile }, { email: email.toLowerCase() }] })) return fail(res, 409, "Mobile or email is already used");

  const company = (await Company.findOne({ name: companyName.trim() })) || (await Company.create({ name: companyName }));
  await User.create({ name: adminName, email, mobile, role: "admin", company: company._id, isVerified: true, passwordHash: await argon2.hash(password) });
  ok(res, company, "Company admin added", 201);
};

exports.setSalonCompany = async (req, res) => {
  const { companyId } = req.body;
  if (!mongoose.isValidObjectId(req.params.id) || (companyId && !mongoose.isValidObjectId(companyId))) return fail(res, 400, "Invalid id");
  if (companyId && !(await Company.exists({ _id: companyId }))) return fail(res, 404, "Company not found");
  const salon = await Salon.findByIdAndUpdate(req.params.id, { company: companyId || null }, { new: true });
  if (!salon) return fail(res, 404, "Salon not found");
  ok(res, salon, "Salon company updated");
};
