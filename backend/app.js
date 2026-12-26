const express = require("express");
const cors = require("cors");
const path = require("path");
const errorHandler = require("./middleware/errorHandler");

const helmet = require("helmet");
const pinoHttp = require("pino-http");
const { rateLimit } = require("express-rate-limit");
const logger = require("./logger");

const app = express();
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(pinoHttp({ logger }));

// P95 latency har 100 request par log hoti hai
const times = [];
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    times.push(Date.now() - start);
    if (times.length < 100) return;
    times.sort((a, b) => a - b);
    logger.info({ p95ms: times[94] }, "latency");
    times.length = 0;
  });
  next();
});

// Allow local development and the deployed frontend URL(s).
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Allow server-to-server tools and local requests without an Origin header.
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
      return callback(null, true);
    }
    return callback(new Error("This website is not allowed to access the API."));
  },
  credentials: true,
}));

// rawBody is needed only to check the Razorpay webhook signature
app.use(express.json({ limit: "100kb", verify: (req, res, buf) => { req.rawBody = buf; } }));

// "$" wali keys hatao (database injection se bachav)
function clean(value) {
  if (!value || typeof value !== "object") return;
  for (const key of Object.keys(value)) {
    if (key.startsWith("$")) delete value[key];
    else clean(value[key]);
  }
}
app.use((req, res, next) => {
  clean(req.body);
  next();
});
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 600 }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: Number(process.env.AUTH_LIMIT) || 60 }));

// Uploaded photos are served from here
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => res.json({ success: true, message: "API is running" }));

app.use("/api", require("./idempotency"));
app.post("/api/auth/logout", (req, res) => res.clearCookie("token").json({ success: true }));
app.use("/api", require("./routes/authRoutes"));
app.use("/api", require("./routes/catalogRoutes"));
app.use("/api", require("./routes/bookingRoutes"));
app.use("/api", require("./routes/manageRoutes"));

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));
app.use(errorHandler);

module.exports = app;
