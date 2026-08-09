// Vercel serverless entrypoint. Vercel treats every file in /api as its
// own serverless function; vercel.json rewrites all incoming paths here
// so the existing Express app (routes, middleware, etc.) can serve them
// unchanged, same as it does locally via server.js.
const app = require("../app");
const connectDB = require("../config/db");

module.exports = async (req, res) => {
  try {
    await connectDB();
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ message: "Database connection failed" }));
    return;
  }
  return app(req, res);
};
