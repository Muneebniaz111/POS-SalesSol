<<<<<<< HEAD
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { buildCorsOptions, securityHeaders, apiLimiter, sanitizeInput } = require("./middleware/security");

const productRoutes = require("./routes/products");
const transactionRoutes = require("./routes/transactions");
const dashboardRoutes = require("./routes/dashboard");

const app = express();

// Security headers on every response (X-Frame-Options, X-Content-Type-Options, HSTS, etc.)
app.use(securityHeaders);

// Only allow browser requests from origins listed in CLIENT_ORIGIN
app.use(cors(buildCorsOptions()));

app.use(express.json());

// Strip any "$"/"." prefixed keys from body/query/params before they can
// reach a Mongoose query — NoSQL injection protection.
app.use(sanitizeInput);

// Rate limit every /api request; a stricter limit is layered on top of
// the sell/buy/trade endpoints specifically (see routes/transactions.js).
app.use("/api", apiLimiter);

app.get("/", (req, res) => {
  res.send("DeviceDesk POS API is running. Use /api/health for a health check.");
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/products", productRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard", dashboardRoutes);

// 404 handler
app.use("/api", (req, res) => res.status(404).json({ message: "Route not found" }));

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`[server] running on http://localhost:${PORT}`));
});
=======
// Local development entrypoint only.
// On Vercel, api/index.js is used instead (see that file + vercel.json).
require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`[server] running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("[server] failed to start:", err.message);
    process.exit(1);
  });
>>>>>>> 7265e6d3c0a5635925b7ec7925201117c194182f
