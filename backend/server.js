const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// Stylist Routes
const stylistRoutes = require("./routes/stylistRoutes");
app.use("/api/stylists", stylistRoutes);

const salonRoutes = require("./routes/salonRoutes");
console.log("Salon Routes Loaded:", typeof salonRoutes);
app.use(
  "/api/salons",
  (req, res, next) => {
    console.log("Salon API Request:", req.method, req.url);
    next();
  },
  salonRoutes,
);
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
