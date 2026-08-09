const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Transaction = require("../models/Transaction");

router.get("/summary", async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [totalProducts, stockAgg, todayTx, lowStockCount, recentTx] = await Promise.all([
      Product.countDocuments(),
      Product.aggregate([
        { $group: { _id: null, totalUnits: { $sum: "$quantity" }, totalValue: { $sum: { $multiply: ["$quantity", "$sellingPrice"] } } } },
      ]),
      Transaction.find({ createdAt: { $gte: startOfDay } }),
      Product.countDocuments({ $expr: { $lte: ["$quantity", "$lowStockThreshold"] } }),
      Transaction.find().sort({ createdAt: -1 }).limit(6),
    ]);

    const todaySales = todayTx
      .filter((t) => t.type === "sell" || t.type === "trade")
      .reduce((sum, t) => sum + (t.subtotal || 0), 0);
    const todayBuys = todayTx
      .filter((t) => t.type === "buy" || t.type === "trade")
      .reduce((sum, t) => sum + (t.tradeInCredit || 0), 0);

    res.json({
      totalProducts,
      totalUnits: stockAgg[0]?.totalUnits || 0,
      inventoryValue: stockAgg[0]?.totalValue || 0,
      lowStockCount,
      todaySales,
      todayBuys,
      todayTransactionCount: todayTx.length,
      recentTransactions: recentTx,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
