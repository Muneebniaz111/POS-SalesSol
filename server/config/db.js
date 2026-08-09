const mongoose = require("mongoose");

<<<<<<< HEAD
async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/phone_pos";
  try {
    await mongoose.connect(uri);
    console.log(`[db] connected -> ${uri}`);
  } catch (err) {
    console.error("[db] connection failed:", err.message);
    process.exit(1);
  }
=======
// Cached across invocations. In a normal long-running server (local dev)
// this just means "connect once". In a serverless environment (Vercel),
// the module can be reused between invocations of the same warm function,
// so caching avoids reconnecting to MongoDB on every request.
let connectionPromise = null;

function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose.connection);
  }

  if (!connectionPromise) {
    const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/phone_pos";
    connectionPromise = mongoose
      .connect(uri)
      .then(() => {
        console.log(`[db] connected -> ${uri.replace(/\/\/.*@/, "//<redacted>@")}`);
        return mongoose.connection;
      })
      .catch((err) => {
        connectionPromise = null; // allow a retry on the next call/request
        console.error("[db] connection failed:", err.message);
        throw err;
      });
  }

  return connectionPromise;
>>>>>>> 7265e6d3c0a5635925b7ec7925201117c194182f
}

module.exports = connectDB;
