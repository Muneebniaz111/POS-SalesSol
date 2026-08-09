const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // e.g. "iPhone 13 Pro"
    brand: { type: String, required: true, trim: true }, // Apple, Samsung...
    category: {
      type: String,
      enum: ["phone", "tablet", "laptop", "accessory", "other"],
      default: "phone",
    },
    condition: {
      type: String,
      enum: ["new", "used", "refurbished"],
      default: "new",
    },
    storage: { type: String, default: "" }, // "128GB"
    color: { type: String, default: "" },
    imei: { type: String, default: "", trim: true }, // serial/IMEI, unique-ish identifier
    costPrice: { type: Number, required: true, default: 0, min: [0, "Cost price cannot be negative"] }, // what the store paid
    sellingPrice: { type: Number, required: true, default: 0, min: [0, "Selling price cannot be negative"] }, // list price
    quantity: { type: Number, required: true, default: 1, min: 0 },
    lowStockThreshold: { type: Number, default: 2 },
    notes: { type: String, default: "" },
    source: {
      type: String,
      enum: ["stock", "trade-in", "purchase"],
      default: "stock",
    }, // how it entered inventory
  },
  { timestamps: true }
);

productSchema.index({ name: "text", brand: "text", imei: "text" });

// Database-level constraint: no two inventory rows may share the same
// non-empty IMEI/serial. Empty strings are excluded via the partial
// filter so multiple accessories without a serial can still coexist.
productSchema.index(
  { imei: 1 },
  { unique: true, partialFilterExpression: { imei: { $type: "string", $gt: "" } } }
);

module.exports = mongoose.model("Product", productSchema);
