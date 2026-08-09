const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");
const Product = require("../models/Product");
const { sellRules, buyRules, tradeRules, handleValidation } = require("../middleware/validators");
const { runWithTransaction } = require("../utils/transactions");
const { transactionLimiter } = require("../middleware/security");

// GET /api/transactions?type=&limit=
router.get("/", async (req, res) => {
  try {
    const { type, limit } = req.query;
    const filter = {};
    if (type && type !== "all") filter.type = type;
    const query = Transaction.find(filter).sort({ createdAt: -1 });
    if (limit) query.limit(Number(limit));
    const transactions = await query.exec();
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/transactions/sell
// body: { customerName, customerPhone, items: [{product, quantity}], paymentMethod, notes }
router.post("/sell", transactionLimiter, sellRules, handleValidation, async (req, res) => {
  try {
    const { customerName, customerPhone, items, paymentMethod, notes } = req.body;

    const transaction = await runWithTransaction(async (session) => {
      const lineItems = [];
      for (const it of items) {
        const product = await Product.findById(it.product).session(session);
        if (!product) {
          const err = new Error(`Product not found: ${it.product}`);
          err.status = 404;
          throw err;
        }
        if (product.quantity < it.quantity) {
          const err = new Error(`Not enough stock for ${product.name}`);
          err.status = 400;
          throw err;
        }
        product.quantity -= it.quantity;
        await product.save({ session });
        lineItems.push({
          product: product._id,
          name: `${product.brand} ${product.name}`,
          quantity: it.quantity,
          price: product.sellingPrice,
        });
      }

      const subtotal = lineItems.reduce((sum, li) => sum + li.price * li.quantity, 0);

      const [created] = await Transaction.create(
        [
          {
            type: "sell",
            customerName: customerName || "Walk-in",
            customerPhone,
            items: lineItems,
            subtotal,
            tradeInCredit: 0,
            totalAmount: subtotal,
            paymentMethod,
            notes,
          },
        ],
        { session }
      );
      return created;
    });

    res.status(201).json(transaction);
  } catch (err) {
    res.status(err.status || 400).json({ message: err.message });
  }
});

// POST /api/transactions/buy
// body: { customerName, customerPhone, device: {...}, valuation, sellingPrice, paymentMethod, notes }
router.post("/buy", transactionLimiter, buyRules, handleValidation, async (req, res) => {
  try {
    const { customerName, customerPhone, device, valuation, sellingPrice, paymentMethod, notes } = req.body;

    const result = await runWithTransaction(async (session) => {
      const [newProduct] = await Product.create(
        [
          {
            name: device.name,
            brand: device.brand,
            category: device.category || "phone",
            condition: device.condition || "used",
            storage: device.storage || "",
            color: device.color || "",
            imei: device.imei || "",
            costPrice: valuation || 0,
            sellingPrice: sellingPrice || Math.round((valuation || 0) * 1.3),
            quantity: 1,
            source: "purchase",
            notes: notes || "",
          },
        ],
        { session }
      );

      const [transaction] = await Transaction.create(
        [
          {
            type: "buy",
            customerName: customerName || "Walk-in",
            customerPhone,
            items: [],
            tradeIn: {
              name: device.name,
              brand: device.brand,
              condition: device.condition,
              imei: device.imei,
              storage: device.storage,
              color: device.color,
              valuation: valuation || 0,
            },
            subtotal: 0,
            tradeInCredit: valuation || 0,
            totalAmount: -(valuation || 0), // store pays the customer
            paymentMethod,
            notes,
          },
        ],
        { session }
      );

      return { transaction, addedProduct: newProduct };
    });

    res.status(201).json(result);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "A device with that IMEI/serial already exists" });
    }
    res.status(err.status || 400).json({ message: err.message });
  }
});

// POST /api/transactions/trade
// body: { customerName, customerPhone, oldDevice: {...valuation}, newItems: [{product, quantity}], paymentMethod, notes }
router.post("/trade", transactionLimiter, tradeRules, handleValidation, async (req, res) => {
  try {
    const { customerName, customerPhone, oldDevice, newItems, paymentMethod, notes } = req.body;

    const result = await runWithTransaction(async (session) => {
      // 1. sell side - decrement stock of the new device(s) going out
      const lineItems = [];
      for (const it of newItems) {
        const product = await Product.findById(it.product).session(session);
        if (!product) {
          const err = new Error(`Product not found: ${it.product}`);
          err.status = 404;
          throw err;
        }
        if (product.quantity < it.quantity) {
          const err = new Error(`Not enough stock for ${product.name}`);
          err.status = 400;
          throw err;
        }
        product.quantity -= it.quantity;
        await product.save({ session });
        lineItems.push({
          product: product._id,
          name: `${product.brand} ${product.name}`,
          quantity: it.quantity,
          price: product.sellingPrice,
        });
      }
      const subtotal = lineItems.reduce((sum, li) => sum + li.price * li.quantity, 0);

      // 2. buy side - add the traded-in device to inventory
      const valuation = oldDevice.valuation || 0;
      const [addedProduct] = await Product.create(
        [
          {
            name: oldDevice.name,
            brand: oldDevice.brand,
            category: oldDevice.category || "phone",
            condition: oldDevice.condition || "used",
            storage: oldDevice.storage || "",
            color: oldDevice.color || "",
            imei: oldDevice.imei || "",
            costPrice: valuation,
            sellingPrice: oldDevice.resalePrice || Math.round(valuation * 1.3),
            quantity: 1,
            source: "trade-in",
          },
        ],
        { session }
      );

      const totalAmount = subtotal - valuation; // positive = customer pays diff, negative = store pays diff

      const [transaction] = await Transaction.create(
        [
          {
            type: "trade",
            customerName: customerName || "Walk-in",
            customerPhone,
            items: lineItems,
            tradeIn: {
              name: oldDevice.name,
              brand: oldDevice.brand,
              condition: oldDevice.condition,
              imei: oldDevice.imei,
              storage: oldDevice.storage,
              color: oldDevice.color,
              valuation,
            },
            subtotal,
            tradeInCredit: valuation,
            totalAmount,
            paymentMethod,
            notes,
          },
        ],
        { session }
      );

      return { transaction, addedProduct };
    });

    res.status(201).json(result);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "A device with that IMEI/serial already exists" });
    }
    res.status(err.status || 400).json({ message: err.message });
  }
});

module.exports = router;
