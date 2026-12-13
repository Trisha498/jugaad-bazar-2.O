
import { body, param, validationResult } from "express-validator";

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Exchange validation failed.",
      errors: errors.array(),
    });
  }

  next();
};

export const createExchangeValidator = [
  body("requestedProduct")
    .notEmpty()
    .withMessage("Requested product is required.")
    .isMongoId()
    .withMessage("Invalid requested product ID."),

  body("offeredProduct")
    .notEmpty()
    .withMessage("Offered product is required.")
    .isMongoId()
    .withMessage("Invalid offered product ID."),

  body("message")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Message cannot exceed 1000 characters."),

  validateRequest,
];

export const exchangeIdValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid exchange ID."),

  validateRequest,
];

export const exchangeActionValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid exchange ID."),

  body("message")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Message cannot exceed 1000 characters."),

  validateRequest,
];
