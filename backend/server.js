require("dotenv").config();
require("./tracing");
const mongoose = require("mongoose");
const app = require("./app");
const { addSampleData } = require("./seed");

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.MONGODB_URI) {
    console.log("MONGODB_URI is empty. Open server/.env and paste your MongoDB link.");
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000, socketTimeoutMS: 20000, maxPoolSize: 50 });
    console.log("MongoDB connected");
  } catch (error) {
    console.log("Could not connect to MongoDB:", error.message);
    console.log("Check your link, your password, and Network Access in MongoDB Atlas.");
    process.exit(1);
  }

  try {
    // First run: put sample salons, stylists and services in an empty database.
    await addSampleData();
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (ADMIN_EMAIL && ADMIN_PASSWORD?.length >= 8) {
      await require("./models/User").updateOne(
        { role: "admin", company: null },
        { email: ADMIN_EMAIL.toLowerCase(), passwordHash: await require("argon2").hash(ADMIN_PASSWORD) }
      );
    }
  } catch (error) {
    console.error("Could not prepare sample data:", error);
    process.exit(1);
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
  server.requestTimeout = 30000;
  server.headersTimeout = 15000;
  process.on("SIGTERM", () => server.close(() => mongoose.disconnect().then(() => process.exit(0))));
  // Alag worker server na ho to jobs yahin chalti hain
  if (process.env.SEPARATE_WORKER !== "true") require("./jobs").startWorker();
}

startServer().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
