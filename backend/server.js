
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const categoryRoutes = require("./routes/categoryRoutes");
const stylistRoutes = require("./routes/stylistRoutes");
const salonRoutes = require("./routes/salonRoutes");
const serviceRoutes = require("./routes/serviceRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Category API
app.use("/api/categories", categoryRoutes);

// Stylist API
app.use("/api/stylists", stylistRoutes);

// Salon API
app.use("/api/salons", salonRoutes);

// Service API
app.use("/api/services", serviceRoutes);

// Test route
app.get("/test-salon", (req, res) => {
  res.send("Salon test working");
});

app.get("/", (req, res) => {
  res.send("Salon API is running");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
