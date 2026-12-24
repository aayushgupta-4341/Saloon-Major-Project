
const mongoose = require("mongoose");

// Proposed shared booking status values
const BOOKING_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "RESCHEDULE_PROPOSED",
  "CANCELLED",
  "PAID",
  "COMPLETED",
  "EXPIRED",
];

// Payment status values
const PAYMENT_STATUSES = [
  "UNPAID",
  "ADVANCE_PAID",
  "PAID",
];

// Escape special characters in search input
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/admin/bookings
const getBookings = async (req, res) => {
  try {
    const {
      search = "",
      status = "all",
      paymentStatus = "all",
      page = "1",
      limit = "10",
    } = req.query;

    // Validate search input
    if (typeof search !== "string" || search.length > 100) {
      return res.status(400).json({
        message: "Invalid search input",
      });
    }

    // Validate booking status
    if (!["all", ...BOOKING_STATUSES].includes(status)) {
      return res.status(400).json({
        message: "Invalid booking status filter",
      });
    }

    // Validate payment status
    if (!["all", ...PAYMENT_STATUSES].includes(paymentStatus)) {
      return res.status(400).json({
        message: "Invalid payment status filter",
      });
    }

    const currentPage = Number(page);
    const pageLimit = Number(limit);

    // Validate pagination
    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !Number.isSafeInteger(currentPage) ||
      currentPage < 1 ||
      currentPage > 10000 ||
      !Number.isInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        message: "Invalid pagination values",
      });
    }

    // Use existing registered models only
    // Do not create duplicate booking models
    const Appointment = mongoose.models.AppointmentRequest;
    const Customer = mongoose.models.Customer;
    const Stylist = mongoose.models.Stylist;
    const Salon = mongoose.models.Salon;

    const availability = {
      bookings: Boolean(Appointment),
      customers: Boolean(Customer),
      stylists: Boolean(Stylist),
      salons: Boolean(Salon),
    };

    // Handle pending shared model integration
    if (!Appointment) {
      return res.status(200).json({
        message: "Shared booking model integration pending",

        availability,

        integrationPending: true,
        resultsComplete: false,

        stats: {
          totalBookings: null,
          pendingBookings: null,
          acceptedBookings: null,
          rescheduledBookings: null,
          completedBookings: null,
          cancelledBookings: null,
          rejectedBookings: null,
          paidBookings: null,
          expiredBookings: null,
        },

        bookings: [],

        pagination: {
          currentPage,
          limit: pageLimit,
          totalRecords: null,
          totalPages: null,
        },

        updatedAt: new Date().toISOString(),
      });
    }

    // Build booking filters
    const filter = {};

    if (status !== "all") {
      filter.status = status;
    }

    if (paymentStatus !== "all") {
      filter.paymentStatus = paymentStatus;
    }

    const searchText = search.trim();

    // Search by booking ID, service, customer,
    // stylist or salon name
    if (searchText) {
      const searchRegex = new RegExp(
        escapeRegex(searchText),
        "i"
      );

      const searchConditions = [
        { "services.name": searchRegex },
      ];

      // Search using complete MongoDB booking ID
      if (/^[a-fA-F0-9]{24}$/.test(searchText)) {
        searchConditions.push({
          _id: new mongoose.Types.ObjectId(searchText),
        });
      }

      // Find matching related records
      const [customers, stylists, salons] = await Promise.all([
        Customer
          ? Customer.find({ name: searchRegex })
              .select("_id")
              .lean()
          : [],

        Stylist
          ? Stylist.find({ name: searchRegex })
              .select("_id")
              .lean()
          : [],

        Salon
          ? Salon.find({ name: searchRegex })
              .select("_id")
              .lean()
          : [],
      ]);

      if (customers.length > 0) {
        searchConditions.push({
          customer: {
            $in: customers.map((customer) => customer._id),
          },
        });
      }

      if (stylists.length > 0) {
        searchConditions.push({
          stylist: {
            $in: stylists.map((stylist) => stylist._id),
          },
        });
      }

      if (salons.length > 0) {
        searchConditions.push({
          salon: {
            $in: salons.map((salon) => salon._id),
          },
        });
      }

      filter.$or = searchConditions;
    }

    const offset = (currentPage - 1) * pageLimit;

    // Prepare paginated booking query
    let bookingQuery = Appointment.find(filter)
      .select(
        "_id customer stylist salon services serviceAddress " +
        "scheduledAt endAt totalDurationMin totalAmount " +
        "status paymentStatus rejectionReason reschedule " +
        "statusHistory createdAt updatedAt"
      )
      .sort({ createdAt: -1, _id: -1 })
      .skip(offset)
      .limit(pageLimit);

    // Populate related records only when models exist
    if (Customer) {
      bookingQuery = bookingQuery.populate(
        "customer",
        "_id name mobileNumber"
      );
    }

    if (Stylist) {
      bookingQuery = bookingQuery.populate(
        "stylist",
        "_id name"
      );
    }

    if (Salon) {
      bookingQuery = bookingQuery.populate(
        "salon",
        "_id name"
      );
    }

    // Fetch bookings and statistics
    const [
      bookings,
      totalBookings,
      pendingBookings,
      acceptedBookings,
      rescheduledBookings,
      completedBookings,
      cancelledBookings,
      rejectedBookings,
      paidBookings,
      expiredBookings,
      totalRecords,
    ] = await Promise.all([
      bookingQuery.lean(),

      Appointment.countDocuments(),

      Appointment.countDocuments({
        status: "PENDING",
      }),

      Appointment.countDocuments({
        status: "ACCEPTED",
      }),

      Appointment.countDocuments({
        status: "RESCHEDULE_PROPOSED",
      }),

      Appointment.countDocuments({
        status: "COMPLETED",
      }),

      Appointment.countDocuments({
        status: "CANCELLED",
      }),

      Appointment.countDocuments({
        status: "REJECTED",
      }),

      Appointment.countDocuments({
        status: "PAID",
      }),

      Appointment.countDocuments({
        status: "EXPIRED",
      }),

      Appointment.countDocuments(filter),
    ]);

    // Format related record information
    const formatReference = (reference, available) => {
      if (!reference) {
        return null;
      }

      if (!available) {
        return {
          id: reference.toString(),
          name: null,
        };
      }

      return {
        id: reference._id?.toString() || null,
        name: reference.name || null,
      };
    };

    // Format booking response
    const formattedBookings = bookings.map((booking) => ({
      id: booking._id.toString(),

      customer: formatReference(
        booking.customer,
        availability.customers
      ),

      customerMobile:
        availability.customers
          ? booking.customer?.mobileNumber || null
          : null,

      stylist: formatReference(
        booking.stylist,
        availability.stylists
      ),

      salon: formatReference(
        booking.salon,
        availability.salons
      ),

      services: (booking.services || []).map((service) => ({
        name: service.name || null,
        durationMin: service.durationMin ?? null,
        price: service.price ?? null,
      })),

      serviceAddress: booking.serviceAddress || null,

      scheduledAt: booking.scheduledAt || null,
      endAt: booking.endAt || null,

      totalDurationMin: booking.totalDurationMin ?? null,
      totalAmount: booking.totalAmount ?? null,

      status: booking.status || null,
      paymentStatus: booking.paymentStatus || null,

      // Actual transaction amounts are not available yet
      amountPaid: null,
      balanceAmount: null,

      rejectionReason: booking.rejectionReason || null,

      reschedule: booking.reschedule
        ? {
            proposedAt: booking.reschedule.proposedAt || null,
            previousAt: booking.reschedule.previousAt || null,
            note: booking.reschedule.note || null,
            expiresAt: booking.reschedule.expiresAt || null,
            respondedAt: booking.reschedule.respondedAt || null,
          }
        : null,

      statusHistory: (booking.statusHistory || []).map(
        (entry) => ({
          status: entry.status || null,
          role: entry.role || null,
          at: entry.at || null,
          note: entry.note || null,
        })
      ),

      createdAt: booking.createdAt || null,
      updatedAt: booking.updatedAt || null,
    }));

    const relatedModelsAvailable =
      availability.customers &&
      availability.stylists &&
      availability.salons;

    const resultsComplete =
      !searchText || relatedModelsAvailable;

    // Return booking management data
    return res.status(200).json({
      message: relatedModelsAvailable
        ? "Bookings fetched successfully"
        : "Bookings fetched with partial model integration",

      availability,

      integrationPending: !relatedModelsAvailable,
      resultsComplete,

      stats: {
        totalBookings,
        pendingBookings,
        acceptedBookings,
        rescheduledBookings,
        completedBookings,
        cancelledBookings,
        rejectedBookings,
        paidBookings,
        expiredBookings,
      },

      bookings: formattedBookings,

      pagination: {
        currentPage,
        limit: pageLimit,
        totalRecords: resultsComplete ? totalRecords : null,
        totalPages: resultsComplete
          ? Math.ceil(totalRecords / pageLimit)
          : null,
      },

      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Admin bookings error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch bookings",
    });
  }
};

module.exports = {
  getBookings,
};
