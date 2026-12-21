
const mongoose = require("mongoose");

// Count documents using existing registered models
const getModelCount = async (modelName, filter = {}) => {
  const Model = mongoose.models[modelName];

  // Shared model has not been integrated yet
  if (!Model) {
    return {
      count: null,
      available: false,
    };
  }

  const count = await Model.countDocuments(filter);

  return {
    count,
    available: true,
  };
};

// Get Admin dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const [
      customers,
      stylists,
      salons,
      categories,
      services,
      activeSalons,
      inactiveSalons,
    ] = await Promise.all([
      getModelCount("Customer"),
      getModelCount("Stylist"),
      getModelCount("Salon"),
      getModelCount("Category"),
      getModelCount("Service"),
      getModelCount("Salon", { status: "AA" }),
      getModelCount("Salon", { status: "IA" }),
    ]);

    // Count customers and stylists only when both models
    // are available
    const usersAvailable =
      customers.available && stylists.available;

    const totalUsers = {
      count: usersAvailable
        ? customers.count + stylists.count
        : null,
      available: usersAvailable,
    };

    return res.status(200).json({
      message: "Dashboard statistics fetched successfully",

      stats: {
        totalUsers,
        totalCustomers: customers,
        totalStylists: stylists,
        totalSalons: salons,
        totalCategories: categories,
        totalServices: services,
        activeSalons,
        inactiveSalons,

        totalBookings: {
          count: null,
          available: false,
          reason: "Final Booking model integration pending",
        },

        pendingApprovals: {
          count: null,
          available: false,
          reason: "Salon approval status not finalized",
        },
      },

      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Admin dashboard error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch dashboard statistics",
    });
  }
};

module.exports = {
  getDashboardStats,
};
