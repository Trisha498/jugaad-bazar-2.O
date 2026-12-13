
import { body, param, validationResult } from "express-validator";

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Product validation failed.",
      errors: errors.array(),
    });
  }

  next();
};

const allowedConditions = [
  "new",
  "like-new",
  "good",
  "fair",
  "used",
];

const allowedListingTypes = [
  "sale",
  "exchange",
  "both",
];

const normalize = (value) =>
  String(value || "").trim().toLowerCase();

export const createProductValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Product title is required.")
    .isLength({ min: 3, max: 120 })
    .withMessage("Title must be between 3 and 120 characters."),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Product description is required.")
    .isLength({ min: 10, max: 3000 })
    .withMessage("Description must be between 10 and 3000 characters."),

  body("category")
    .trim()
    .notEmpty()
    .withMessage("Product category is required.")
    .isLength({ max: 80 })
    .withMessage("Category name is too long."),

  body("condition")
    .custom((value) => {
      if (!allowedConditions.includes(normalize(value))) {
        throw new Error("Invalid product condition.");
      }
      return true;
    }),

  body("price")
    .notEmpty()
    .withMessage("Selling price is required.")
    .isFloat({ min: 0, max: 10000000 })
    .withMessage("Enter a valid selling price.")
    .toFloat(),

  body("originalPrice")
    .optional({ values: "falsy" })
    .isFloat({ min: 0, max: 10000000 })
    .withMessage("Enter a valid original price.")
    .toFloat(),

  body("listingType")
    .optional()
    .custom((value) => {
      if (!allowedListingTypes.includes(normalize(value))) {
        throw new Error("Invalid listing type.");
      }
      return true;
    }),

  body("college")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 120 })
    .withMessage("College name is too long."),

  body("city")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 80 })
    .withMessage("City name is too long."),

  validateRequest,
];

export const updateProductValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid product ID."),

  body("title")
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage("Title must be between 3 and 120 characters."),

  body("description")
    .optional()
    .trim()
    .isLength({ min: 10, max: 3000 })
    .withMessage("Description must be between 10 and 3000 characters."),

  body("category")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty."),

  body("condition")
    .optional()
    .custom((value) => {
      if (!allowedConditions.includes(normalize(value))) {
        throw new Error("Invalid product condition.");
      }
      return true;
    }),

  body("price")
    .optional()
    .isFloat({ min: 0, max: 10000000 })
    .withMessage("Enter a valid selling price.")
    .toFloat(),

  body("originalPrice")
    .optional({ values: "falsy" })
    .isFloat({ min: 0, max: 10000000 })
    .withMessage("Enter a valid original price.")
    .toFloat(),

  body("listingType")
    .optional()
    .custom((value) => {
      if (!allowedListingTypes.includes(normalize(value))) {
        throw new Error("Invalid listing type.");
      }
      return true;
    }),

  body("college")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 120 })
    .withMessage("College name is too long."),

  body("city")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 80 })
    .withMessage("City name is too long."),

  validateRequest,
];

export const productIdValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid product ID."),

  validateRequest,
];
