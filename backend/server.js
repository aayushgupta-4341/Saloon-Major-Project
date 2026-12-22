require("dotenv").config();

require("dns").setServers(["8.8.8.8", "1.1.1.1"]);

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

// Category Routes
app.use("/api/categories", categoryRoutes);

// Stylist Routes
app.use("/api/stylists", stylistRoutes);

// Salon Routes
app.use("/api/salons", salonRoutes);

app.use("/api/services", serviceRoutes);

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
