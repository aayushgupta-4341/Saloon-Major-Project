require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// Customer authentication and profile routes
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");

// Team module routes
const categoryRoutes = require("./routes/categoryRoutes");
const stylistRoutes = require("./routes/stylistRoutes");
const salonRoutes = require("./routes/salonRoutes");
const serviceRoutes = require("./routes/serviceRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication API
app.use("/api/auth", authRoutes);

// Customer Profile API
app.use("/api/profile", profileRoutes);

// Category API
app.use("/api/categories", categoryRoutes);

// Stylist API
app.use("/api/stylists", stylistRoutes);

// Salon API
app.use("/api/salons", salonRoutes);

// Service API
app.use("/api/services", serviceRoutes);

// Test routes
app.get("/test-salon", (req, res) => {
  res.send("Salon test working");
});

app.get("/", (req, res) => {
  res.send("Salon API is running");
});

// Server configuration
const PORT = process.env.PORT || 5000;

// Connect MongoDB and start server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("AUTH AND PROFILE ROUTES REGISTERED");
  });
};

startServer();