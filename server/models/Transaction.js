const mongoose = require("mongoose");

const lineItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: String,
    quantity: { type: Number, default: 1, min: [1, "Quantity must be at least 1"] },
    price: { type: Number, default: 0, min: [0, "Price cannot be negative"] },
  },
  { _id: false }
);

const tradeInDeviceSchema = new mongoose.Schema(
  {
    name: String,
    brand: String,
    condition: String,
    imei: String,
    storage: String,
    color: String,
    valuation: { type: Number, default: 0, min: [0, "Valuation cannot be negative"] }, // amount credited/paid for this device
  },
  { _id: false }
);

const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["sell", "buy", "trade"],
      required: true,
    },
    customerName: { type: String, default: "Walk-in" },
    customerPhone: { type: String, default: "" },

    // items sold to the customer (used by "sell" and "trade")
    items: { type: [lineItemSchema], default: [] },

    // device acquired from the customer (used by "buy" and "trade")
    tradeIn: { type: tradeInDeviceSchema, default: null },

    subtotal: { type: Number, default: 0, min: [0, "Subtotal cannot be negative"] }, // sum of items sold
    tradeInCredit: { type: Number, default: 0, min: [0, "Trade-in credit cannot be negative"] }, // value given for traded/bought device
    totalAmount: { type: Number, default: 0 }, // net amount: positive = customer pays store, negative = store pays customer
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "bank_transfer", "other"],
      default: "cash",
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
