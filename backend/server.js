const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const categoryRoutes = require("./routes/categoryRoutes");
const stylistRoutes = require("./routes/stylistRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Category API
app.use("/api/categories", categoryRoutes);

// Stylist API
app.use("/api/stylists", stylistRoutes);

app.get("/", (req, res) => {
  res.send("Salon API running");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();