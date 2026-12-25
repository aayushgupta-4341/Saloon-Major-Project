require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// ==========================================
// CUSTOMER AUTHENTICATION AND PROFILE ROUTES
// ==========================================

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");

// ==========================================
// SHARED CUSTOMER AND SALON ROUTES
// ==========================================

const categoryRoutes = require("./routes/categoryRoutes");
const stylistRoutes = require("./routes/stylistRoutes");
const salonRoutes = require("./routes/salonRoutes");
const serviceRoutes = require("./routes/serviceRoutes");

// ==========================================
// ADMIN ROUTES
// ==========================================

const adminAuthRoutes = require("./routes/adminAuthRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const adminUsersRoutes = require("./routes/adminUsersRoutes");
const adminSalonsRoutes = require("./routes/adminSalonsRoutes");
const adminBookingsRoutes = require("./routes/adminBookingsRoutes");
const adminCategoriesRoutes = require("./routes/adminCategoriesRoutes");
const adminPaymentsRoutes = require("./routes/adminPaymentsRoutes");

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());

// ==========================================
// CUSTOMER AUTHENTICATION AND PROFILE APIs
// ==========================================

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);

// ==========================================
// SHARED API ROUTES
// ==========================================

app.use("/api/categories", categoryRoutes);
app.use("/api/stylists", stylistRoutes);
app.use("/api/salons", salonRoutes);
app.use("/api/services", serviceRoutes);

// Appointment requests: create, accept, reject, reschedule
app.use("/api/appointments", require("./modules/appointments"));

// ==========================================
// ADMIN API ROUTES
// ==========================================

app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/users", adminUsersRoutes);
app.use("/api/admin/salons", adminSalonsRoutes);
app.use("/api/admin/bookings", adminBookingsRoutes);
app.use("/api/admin/categories", adminCategoriesRoutes);
app.use("/api/admin/payments", adminPaymentsRoutes);

// ==========================================
// TEST ROUTES
// ==========================================

app.get("/test-salon", (req, res) => {
  res.send("Salon test working");
});

app.get("/", (req, res) => {
  res.send("Salon API is running");
});

// ==========================================
// SERVER CONFIGURATION
// ==========================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in .env");
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);

      console.log("Customer authentication routes registered");
      console.log("Customer profile routes registered");

      console.log("Category routes registered");
      console.log("Stylist routes registered");
      console.log("Salon routes registered");
      console.log("Service routes registered");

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
