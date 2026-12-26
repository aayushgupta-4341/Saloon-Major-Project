require("dotenv").config();
require("./tracing");
const mongoose = require("mongoose");
const { startWorker } = require("./jobs");

mongoose.connect(process.env.MONGODB_URI).then(startWorker).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
