
const mongoose = require("mongoose");

// Escape special characters in search input
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Get registered users
const getUsers = async (req, res) => {
  try {
    const {
      search = "",
      role = "all",
      verification = "all",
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

    // Validate role filter
    const validRoles = ["all", "customer", "stylist"];

    if (!validRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid role filter",
      });
    }

    // Validate verification filter
    const validVerification = [
      "all",
      "verified",
      "unverified",
    ];

    if (!validVerification.includes(verification)) {
      return res.status(400).json({
        message: "Invalid verification filter",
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

    // Reuse existing registered team models
    const Customer = mongoose.models.Customer;
    const Stylist = mongoose.models.Stylist;

    const availability = {
      customers: Boolean(Customer),
      stylists: Boolean(Stylist),
    };

    const searchText = search.trim();

    const searchRegex = new RegExp(
      escapeRegex(searchText),
      "i"
    );

    const customerFilter = {};
    const stylistFilter = {};

    // Customer search
    if (searchText) {
      customerFilter.$or = [
        { name: searchRegex },
        { mobileNumber: searchRegex },
        { location: searchRegex },
      ];

      stylistFilter.name = searchRegex;
    }

    // Verification applies only to customers
    if (verification === "verified") {
      customerFilter.isVerified = true;
    }

    if (verification === "unverified") {
      customerFilter.isVerified = false;
    }

    const includeCustomers =
      role === "all" || role === "customer";

    const includeStylists =
      (role === "all" || role === "stylist") &&
      verification === "all";

    const offset = (currentPage - 1) * pageLimit;
    const fetchLimit = offset + pageLimit;

    // Fetch users and statistics
    const [
      customers,
      stylists,
      totalCustomers,
      totalStylists,
      verifiedCustomers,
      unverifiedCustomers,
      matchedCustomers,
      matchedStylists,
    ] = await Promise.all([
      Customer && includeCustomers
        ? Customer.find(customerFilter)
            .select(
              "_id name mobileNumber location isVerified createdAt"
            )
            .sort({ createdAt: -1, _id: -1 })
            .limit(fetchLimit)
            .lean()
        : [],

      Stylist && includeStylists
        ? Stylist.find(stylistFilter)
            .select("_id name createdAt")
            .sort({ createdAt: -1, _id: -1 })
            .limit(fetchLimit)
            .lean()
        : [],

      Customer
        ? Customer.countDocuments()
        : null,

      Stylist
        ? Stylist.countDocuments()
        : null,

      Customer
        ? Customer.countDocuments({
            isVerified: true,
          })
        : null,

      Customer
        ? Customer.countDocuments({
            isVerified: false,
          })
        : null,

      Customer && includeCustomers
        ? Customer.countDocuments(customerFilter)
        : 0,

      Stylist && includeStylists
        ? Stylist.countDocuments(stylistFilter)
        : 0,
    ]);

    // Format customer records
    const customerUsers = customers.map((customer) => ({
      id: customer._id.toString(),
      name: customer.name,
      mobileNumber: customer.mobileNumber || null,
      location: customer.location || null,
      role: "customer",
      verificationStatus:
        customer.isVerified === true
          ? "Verified"
          : customer.isVerified === false
          ? "Unverified"
          : "Not available",
      accountStatus: null,
      joinedAt: customer.createdAt || null,
    }));

    // Format stylist records
    const stylistUsers = stylists.map((stylist) => ({
      id: stylist._id.toString(),
      name: stylist.name,
      mobileNumber: null,
      location: null,
      role: "stylist",
      verificationStatus: "Not available",
      accountStatus: null,
      joinedAt: stylist.createdAt || null,
    }));

    // Combine and sort available users
    const allUsers = [
      ...customerUsers,
      ...stylistUsers,
    ].sort((a, b) => {
      const dateA = a.joinedAt
        ? new Date(a.joinedAt).getTime()
        : 0;

      const dateB = b.joinedAt
        ? new Date(b.joinedAt).getTime()
        : 0;

      return (
        dateB - dateA ||
        b.id.localeCompare(a.id) ||
        a.role.localeCompare(b.role)
      );
    });

    const paginatedUsers = allUsers.slice(
      offset,
      offset + pageLimit
    );

    const totalMatchedUsers =
      matchedCustomers + matchedStylists;

    const allModelsAvailable =
      availability.customers &&
      availability.stylists;

    const resultsComplete =
      (!includeCustomers || availability.customers) &&
      (!includeStylists || availability.stylists);

    return res.status(200).json({
      message: resultsComplete
        ? "Users fetched successfully"
        : "Shared user model integration pending",

      availability,

      integrationPending: !allModelsAvailable,

      resultsComplete,

      stats: {
        totalUsers: allModelsAvailable
          ? totalCustomers + totalStylists
          : null,

        totalCustomers,
        totalStylists,
        verifiedCustomers,
        unverifiedCustomers,
      },

      users: paginatedUsers,

      pagination: {
        currentPage,
        limit: pageLimit,
        totalRecords: resultsComplete
          ? totalMatchedUsers
          : null,
        totalPages: resultsComplete
          ? Math.ceil(totalMatchedUsers / pageLimit)
          : null,
      },

      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error(
      "Admin users error:",
      error.message
    );

    return res.status(500).json({
      message: "Failed to fetch users",
    });
  }
};

module.exports = {
  getUsers,
};
