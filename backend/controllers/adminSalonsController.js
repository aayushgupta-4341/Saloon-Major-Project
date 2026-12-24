
const mongoose = require("mongoose");

// Escape special characters in search input
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Format both string and structured addresses
const formatSalonAddress = (address) => {
  if (typeof address === "string") {
    return {
      line1: null,
      area: address,
      city: null,
      state: null,
      pincode: null,
    };
  }

  return {
    line1: address?.line1 || null,
    area: address?.area || null,
    city: address?.city || null,
    state: address?.state || null,
    pincode: address?.pincode || null,
  };
};

// Format both numeric and structured ratings
const formatSalonRating = (rating) => {
  if (typeof rating === "number") {
    return {
      average: rating,
      count: null,
    };
  }

  return {
    average: rating?.avg ?? rating?.average ?? null,
    count: rating?.count ?? null,
  };
};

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
      !/^\d+$/.test(page) ||
      !/^\d+$/.test(limit) ||
      !Number.isSafeInteger(currentPage) ||
      currentPage < 1 ||
      currentPage > 10000 ||
      !Number.isSafeInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        message: "Invalid pagination values",
      });
    }

    const Salon = mongoose.models.Salon;

    // Handle pending shared model integration
    if (!Salon) {
      return res.status(200).json({
        message: "Shared salon model integration pending",

        availability: {
          salons: false,
          status: false,
          type: false,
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

    // Detect fields supported by the shared schema
    const supportsStatus = Boolean(
      Salon.schema.path("status")
    );

    const supportsType = Boolean(
      Salon.schema.path("type")
    );

    const availability = {
      salons: true,
      status: supportsStatus,
      type: supportsType,
    };

    // Do not silently apply unsupported filters
    if (status !== "all" && !supportsStatus) {
      return res.status(400).json({
        message:
          "Salon status filtering is unavailable until status integration is completed.",
      });
    }

    if (type !== "all" && !supportsType) {
      return res.status(400).json({
        message:
          "Salon type filtering is unavailable until type integration is completed.",
      });
    }

    // Build search conditions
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
      ];

      // Support the current string address
      if (Salon.schema.path("address")?.instance === "String") {
        filter.$or.push({
          address: searchRegex,
        });
      } else {
        // Support structured addresses if added later
        [
          "address.line1",
          "address.area",
          "address.city",
          "address.state",
          "address.pincode",
        ].forEach((field) => {
          if (Salon.schema.path(field)) {
            filter.$or.push({
              [field]: searchRegex,
            });
          }
        });
      }

      if (Salon.schema.path("description")) {
        filter.$or.push({
          description: searchRegex,
        });
      }
    }

    // Apply supported filters
    if (status !== "all") {
      filter.status = status;
    }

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
          "_id name type about description phone address openingTime closingTime rating status image createdAt"
        )
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(offset)
        .limit(pageLimit)
        .lean(),

      Salon.countDocuments(),

      supportsStatus
        ? Salon.countDocuments({ status: "AA" })
        : Promise.resolve(null),

      supportsStatus
        ? Salon.countDocuments({ status: "IA" })
        : Promise.resolve(null),

      Salon.countDocuments(filter),
    ]);

    // Format records for the existing Admin frontend
    const formattedSalons = salons.map((salon) => ({
      id: salon._id.toString(),

      name: salon.name,

      type: salon.type || null,

      about:
        salon.about ||
        salon.description ||
        null,

      phone: salon.phone || null,

      address: formatSalonAddress(salon.address),

      openingTime: salon.openingTime || null,

      closingTime: salon.closingTime || null,

      rating: formatSalonRating(salon.rating),

      image: salon.image || null,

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

    return res.status(200).json({
      message: "Salons fetched successfully",

      availability,

      integrationPending:
        !supportsStatus || !supportsType,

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