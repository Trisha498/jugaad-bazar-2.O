
import { body, param, validationResult } from "express-validator";

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "User validation failed.",
      errors: errors.array(),
    });
  }

  next();
};

export const updateProfileValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage("Name must be between 2 and 60 characters."),

  body("college")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 120 })
    .withMessage("College name is too long."),

  body("course")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 80 })
    .withMessage("Course name is too long."),

  body("city")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 80 })
    .withMessage("City name is too long."),

  body("bio")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 500 })
    .withMessage("Bio cannot exceed 500 characters."),

  body("avatar")
    .not()
    .exists()
    .withMessage("Use the avatar upload endpoint to change your avatar."),

  body("role")
    .not()
    .exists()
    .withMessage("You cannot change your account role."),

  body("isBlocked")
    .not()
    .exists()
    .withMessage("You cannot change your account restriction status."),

  body("isVerified")
    .not()
    .exists()
    .withMessage("You cannot directly change verification status."),

  validateRequest,
];

export const verificationValidator = [
  body("collegeEmail")
    .trim()
    .notEmpty()
    .withMessage("College email is required.")
    .isEmail()
    .withMessage("Enter a valid college email address.")
    .normalizeEmail(),

  body("studentId")
    .trim()
    .notEmpty()
    .withMessage("Student ID is required.")
    .isLength({ min: 2, max: 50 })
    .withMessage("Student ID must be between 2 and 50 characters."),

  validateRequest,
];

export const userIdValidator = [
  param("id")
    .isMongoId()
    .withMessage("Invalid user ID."),

  validateRequest,
];

export const changePasswordValidator = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required."),

  body("newPassword")
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage("New password must be between 8 and 72 characters."),

  validateRequest,
];
