
const mongoose = require("mongoose");

// Escape special characters in search input
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Fetch salons for Admin Management
const getSalons = async (req, res) => {
  try {
    const {
      search = "",
      status = "all",
      type = "all",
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

    // Validate status filter
    if (!["all", "AA", "IA"].includes(status)) {
      return res.status(400).json({
        message: "Invalid salon status filter",
      });
    }

    // Validate salon type
    if (
      !["all", "UNISEX", "MEN", "WOMEN"].includes(type)
    ) {
      return res.status(400).json({
        message: "Invalid salon type filter",
      });
    }

    // Validate pagination
    const currentPage = Number(page);
    const pageLimit = Number(limit);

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

    // Use the shared Salon model when integrated
    const Salon = mongoose.models.Salon;

    // Handle pending model integration
    if (!Salon) {
      return res.status(200).json({
        message: "Shared salon model integration pending",

        availability: {
          salons: false,
        },

        integrationPending: true,
        resultsComplete: false,

        stats: {
          totalSalons: null,
          activeSalons: null,
          inactiveSalons: null,
        },

        salons: [],

        pagination: {
          currentPage,
          limit: pageLimit,
          totalRecords: null,
          totalPages: null,
        },

        updatedAt: new Date().toISOString(),
      });
    }

    // Build search and filter conditions
    const filter = {};
    const searchText = search.trim();

    if (searchText) {
      const searchRegex = new RegExp(
        escapeRegex(searchText),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { phone: searchRegex },
        { "address.area": searchRegex },
        { "address.city": searchRegex },
        { "address.state": searchRegex },
        { "address.pincode": searchRegex },
      ];
    }

    // Apply status filter
    if (status !== "all") {
      filter.status = status;
    }

    // Apply salon type filter
    if (type !== "all") {
      filter.type = type;
    }

    const offset = (currentPage - 1) * pageLimit;

    // Fetch records and statistics
    const [
      salons,
      totalSalons,
      activeSalons,
      inactiveSalons,
      totalRecords,
    ] = await Promise.all([
      Salon.find(filter)
        .select(
          "_id name type about phone address openingTime closingTime rating status createdAt"
        )
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(offset)
        .limit(pageLimit)
        .lean(),

      Salon.countDocuments(),

      Salon.countDocuments({
        status: "AA",
      }),

      Salon.countDocuments({
        status: "IA",
      }),

      Salon.countDocuments(filter),
    ]);

    // Format salon records
    const formattedSalons = salons.map((salon) => ({
      id: salon._id.toString(),

      name: salon.name,

      type: salon.type || null,

      about: salon.about || null,

      phone: salon.phone || null,

      address: {
        line1: salon.address?.line1 || null,
        area: salon.address?.area || null,
        city: salon.address?.city || null,
        state: salon.address?.state || null,
        pincode: salon.address?.pincode || null,
      },

      openingTime: salon.openingTime || null,

      closingTime: salon.closingTime || null,

      rating: {
        average: salon.rating?.avg ?? null,
        count: salon.rating?.count ?? null,
      },

      status: salon.status || null,

      statusLabel:
        salon.status === "AA"
          ? "Active"
          : salon.status === "IA"
          ? "Inactive"
          : "Not available",

      approvalStatus: null,

      ownerName: null,

      createdAt: salon.createdAt || null,
    }));

    // Return successful response
    return res.status(200).json({
      message: "Salons fetched successfully",

      availability: {
        salons: true,
      },

      integrationPending: false,
      resultsComplete: true,

      stats: {
        totalSalons,
        activeSalons,
        inactiveSalons,
      },

      salons: formattedSalons,

      pagination: {
        currentPage,
        limit: pageLimit,
        totalRecords,
        totalPages: Math.ceil(
          totalRecords / pageLimit
        ),
      },

      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error(
      "Admin salons error:",
      error.message
    );

    return res.status(500).json({
      message: "Failed to fetch salons",
    });
  }
};

module.exports = {
  getSalons,
};
