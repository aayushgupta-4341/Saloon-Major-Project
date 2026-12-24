const mongoose = require("mongoose");

const PAYMENT_STATUSES = [
  "UNPAID",
  "ADVANCE_PAID",
  "PAID",
];

const PAYMENT_METHODS = [
  "UPI",
  "Card",
  "Not Selected",
];

// GET /api/admin/payments
const getPayments = async (req, res) => {
  try {
    const {
      search = "",
      status = "all",
      method = "all",
      page = "1",
      limit = "10",
    } = req.query;

    // Validate search input
    if (
      typeof search !== "string" ||
      search.length > 100
    ) {
      return res.status(400).json({
        message: "Invalid search input",
      });
    }

    // Validate payment status
    if (
      !["all", ...PAYMENT_STATUSES].includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid payment status filter",
      });
    }

    // Validate payment method
    if (
      !["all", ...PAYMENT_METHODS].includes(method)
    ) {
      return res.status(400).json({
        message: "Invalid payment method filter",
      });
    }

    // Validate pagination
    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !/^\d+$/.test(page) ||
      !/^\d+$/.test(limit) ||
      !Number.isSafeInteger(currentPage) ||
      !Number.isSafeInteger(pageLimit) ||
      currentPage < 1 ||
      currentPage > 10000 ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        message: "Invalid pagination values",
      });
    }

    // Detect existing shared models
    // Do not create duplicate models
    const availability = {
      payments: Boolean(mongoose.models.Payment),
      bookings: Boolean(
        mongoose.models.AppointmentRequest
      ),
      customers: Boolean(mongoose.models.Customer),
      salons: Boolean(mongoose.models.Salon),
    };

    // Payment schema and transaction mapping
    // must be finalized with the team.
    // Return unavailable values instead of fake data.

    return res.status(200).json({
      message: "Shared payment integration pending",

      availability,

      integrationPending: true,
      resultsComplete: false,

      stats: {
        totalRecords: null,
        totalCollected: null,
        totalOutstanding: null,
        fullyPaid: null,
        advancePaid: null,
        unpaid: null,
      },

      payments: [],

      allowedValues: {
        statuses: PAYMENT_STATUSES,
        methods: PAYMENT_METHODS,
      },

      pagination: {
        currentPage,
        limit: pageLimit,
        totalRecords: null,
        totalPages: null,
      },

      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error(
      "Admin payments error:",
      error.message
    );

    return res.status(500).json({
      message: "Failed to fetch payments",
    });
  }
};

module.exports = {
  getPayments,
};