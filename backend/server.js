const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

require("dotenv").config();

// Import Admin routes
const adminAuthRoutes = require("./routes/adminAuthRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const adminUsersRoutes = require("./routes/adminUsersRoutes");
const adminSalonsRoutes = require("./routes/adminSalonsRoutes");
const adminBookingsRoutes = require("./routes/adminBookingsRoutes");
const adminCategoriesRoutes = require("./routes/adminCategoriesRoutes");
const adminPaymentsRoutes = require("./routes/adminPaymentsRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("Salon API running");
});

// Admin API routes
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/users", adminUsersRoutes);
app.use("/api/admin/salons", adminSalonsRoutes);
app.use("/api/admin/bookings", adminBookingsRoutes);
app.use("/api/admin/categories", adminCategoriesRoutes);
app.use("/api/admin/payments", adminPaymentsRoutes);

// Server port
const PORT = process.env.PORT || 5000;

// Connect MongoDB and start server
const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`Server on ${PORT}`);
      console.log("Admin authentication routes registered");
      console.log("Admin dashboard routes registered");
      console.log("Admin user management routes registered");
      console.log("Admin salon management routes registered");
      console.log("Admin booking management routes registered");
      console.log("Admin category management routes registered");
      console.log("Admin payment management routes registered");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();