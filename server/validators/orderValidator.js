
import { body, param, validationResult } from "express-validator";

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Order validation failed.",
      errors: errors.array(),
    });
  }

  next();
};

export const createOrderValidator = [
  body("product")
    .notEmpty()
    .withMessage("Product ID is required.")
    .isMongoId()
    .withMessage("Invalid product ID."),

  body("message")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Message cannot exceed 1000 characters."),

  validateRequest,
];

export const orderIdValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid order ID."),

  validateRequest,
];

export const orderActionValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid order ID."),

  body("message")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Message cannot exceed 1000 characters."),

  validateRequest,
];
