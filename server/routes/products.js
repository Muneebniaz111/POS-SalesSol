const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const { productCreateRules, productUpdateRules, handleValidation } = require("../middleware/validators");

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/products?search=&category=&lowStock=true
router.get("/", async (req, res) => {
  try {
    const { search, category, lowStock } = req.query;
    const filter = {};
    if (category && category !== "all") filter.category = category;
    if (search) {
      const terms = String(search)
        .trim()
        .split(/[\s,]+/)
        .map((term) => term.trim())
        .filter(Boolean);

      filter.$and = terms.map((term) => ({
        $or: [
          { name: { $regex: escapeRegExp(term), $options: "i" } },
          { brand: { $regex: escapeRegExp(term), $options: "i" } },
          { imei: { $regex: escapeRegExp(term), $options: "i" } },
        ],
      }));
    }
    let products = await Product.find(filter).sort({ createdAt: -1 });
    if (lowStock === "true") {
      products = products.filter((p) => p.quantity <= p.lowStockThreshold);
    }
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/products
router.post("/", productCreateRules, handleValidation, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "A device with that IMEI/serial already exists" });
    }
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/products/:id
router.put("/:id", productUpdateRules, handleValidation, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "A device with that IMEI/serial already exists" });
    }
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/products/:id
router.delete("/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
