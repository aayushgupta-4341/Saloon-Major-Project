const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// Stylist Routes
const stylistRoutes = require("./routes/stylistRoutes");
app.use("/api/stylists", stylistRoutes);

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
