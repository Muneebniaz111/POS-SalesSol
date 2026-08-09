const { body, validationResult } = require("express-validator");

const CATEGORIES = ["phone", "tablet", "laptop", "accessory", "other"];
const CONDITIONS = ["new", "used", "refurbished"];
const PAYMENT_METHODS = ["cash", "card", "bank_transfer", "other"];

/** Collects express-validator results; if any field failed, respond 400
 *  with a clear field-by-field error list instead of letting bad data
 *  reach the database layer. */
function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Please fix the highlighted fields.",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

// ---------- Products (Inventory) ----------

const productCreateRules = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 120 }),
  body("brand").trim().notEmpty().withMessage("Brand is required").isLength({ max: 80 }),
  body("category").optional().isIn(CATEGORIES).withMessage("Invalid category"),
  body("condition").optional().isIn(CONDITIONS).withMessage("Invalid condition"),
  body("storage").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
  body("color").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
  body("imei").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
  body("costPrice").notEmpty().withMessage("Cost price is required").isFloat({ min: 0 }).withMessage("Cost price must be 0 or more"),
  body("sellingPrice").notEmpty().withMessage("Selling price is required").isFloat({ min: 0 }).withMessage("Selling price must be 0 or more"),
  body("quantity").optional().isInt({ min: 0 }).withMessage("Quantity must be 0 or more"),
];

// Same as create, but every field is optional (partial updates via PUT are allowed)
const productUpdateRules = [
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty").isLength({ max: 120 }),
  body("brand").optional().trim().notEmpty().withMessage("Brand cannot be empty").isLength({ max: 80 }),
  body("category").optional().isIn(CATEGORIES).withMessage("Invalid category"),
  body("condition").optional().isIn(CONDITIONS).withMessage("Invalid condition"),
  body("storage").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
  body("color").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
  body("imei").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
  body("costPrice").optional().isFloat({ min: 0 }).withMessage("Cost price must be 0 or more"),
  body("sellingPrice").optional().isFloat({ min: 0 }).withMessage("Selling price must be 0 or more"),
  body("quantity").optional().isInt({ min: 0 }).withMessage("Quantity must be 0 or more"),
];

// ---------- Transactions ----------

const sellRules = [
  body("customerName").optional({ checkFalsy: true }).trim().isLength({ max: 120 }),
  body("customerPhone").optional({ checkFalsy: true }).trim().isLength({ max: 30 }),
  body("items").isArray({ min: 1 }).withMessage("At least one item is required"),
  body("items.*.product").isMongoId().withMessage("Invalid product reference"),
  body("items.*.quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  body("paymentMethod").optional().isIn(PAYMENT_METHODS).withMessage("Invalid payment method"),
  body("notes").optional({ checkFalsy: true }).trim().isLength({ max: 500 }),
];

const buyRules = [
  body("customerName").optional({ checkFalsy: true }).trim().isLength({ max: 120 }),
  body("customerPhone").optional({ checkFalsy: true }).trim().isLength({ max: 30 }),
  body("device").notEmpty().withMessage("Device details are required"),
  body("device.name").trim().notEmpty().withMessage("Device name is required").isLength({ max: 120 }),
  body("device.brand").trim().notEmpty().withMessage("Device brand is required").isLength({ max: 80 }),
  body("device.category").optional().isIn(CATEGORIES).withMessage("Invalid category"),
  body("device.condition").optional().isIn(CONDITIONS).withMessage("Invalid condition"),
  body("device.imei").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
  body("valuation").notEmpty().withMessage("Amount to pay the customer is required").isFloat({ min: 0 }).withMessage("Amount must be 0 or more"),
  body("sellingPrice").optional().isFloat({ min: 0 }).withMessage("Resale price must be 0 or more"),
  body("paymentMethod").optional().isIn(PAYMENT_METHODS).withMessage("Invalid payment method"),
  body("notes").optional({ checkFalsy: true }).trim().isLength({ max: 500 }),
];

const tradeRules = [
  body("customerName").optional({ checkFalsy: true }).trim().isLength({ max: 120 }),
  body("customerPhone").optional({ checkFalsy: true }).trim().isLength({ max: 30 }),
  body("oldDevice").notEmpty().withMessage("Trade-in device details are required"),
  body("oldDevice.name").trim().notEmpty().withMessage("Trade-in device name is required").isLength({ max: 120 }),
  body("oldDevice.brand").trim().notEmpty().withMessage("Trade-in device brand is required").isLength({ max: 80 }),
  body("oldDevice.condition").optional().isIn(CONDITIONS).withMessage("Invalid condition"),
  body("oldDevice.imei").optional({ checkFalsy: true }).trim().isLength({ max: 40 }),
  body("oldDevice.valuation").notEmpty().withMessage("Trade-in value is required").isFloat({ min: 0 }).withMessage("Trade-in value must be 0 or more"),
  body("newItems").isArray({ min: 1 }).withMessage("Select at least one device to sell in the trade"),
  body("newItems.*.product").isMongoId().withMessage("Invalid product reference"),
  body("newItems.*.quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  body("paymentMethod").optional().isIn(PAYMENT_METHODS).withMessage("Invalid payment method"),
  body("notes").optional({ checkFalsy: true }).trim().isLength({ max: 500 }),
];

module.exports = {
  handleValidation,
  productCreateRules,
  productUpdateRules,
  sellRules,
  buyRules,
  tradeRules,
};
