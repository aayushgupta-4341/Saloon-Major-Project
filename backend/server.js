
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

require("dotenv").config();

// Import Admin routes
const adminAuthRoutes = require("./routes/adminAuthRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const adminUsersRoutes = require("./routes/adminUsersRoutes");
const adminSalonsRoutes = require("./routes/adminSalonsRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Root API
app.get("/", (req, res) => {
  res.send("Salon API running");
});

// Admin authentication routes
app.use("/api/admin/auth", adminAuthRoutes);

// Admin dashboard routes
app.use("/api/admin/dashboard", adminDashboardRoutes);

// Admin user management routes
app.use("/api/admin/users", adminUsersRoutes);

// Admin salon management routes
app.use("/api/admin/salons", adminSalonsRoutes);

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
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
