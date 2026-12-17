const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Salon API running");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (process.env.MONGO_URI) {
    await connectDB();
  } else {
    console.log("MONGO_URI not configured yet");
  }

  app.listen(PORT, () => {
    console.log(`Server on ${PORT}`);
  });
};

startServer();
