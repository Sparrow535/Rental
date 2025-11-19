import { body, param, query } from "express-validator";

export const validateRegister = [
  body("name").trim().notEmpty().withMessage("Name required"),
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Min 6 chars"),
];

export const validateLogin = [
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password required"),
];

export const validateItemCreate = [
  body("title").trim().notEmpty(),
  body("description").trim().notEmpty(),
  body("category").optional().trim(),
  body("pricePerDay").isFloat({ min: 0 }),
  body("deposit").optional().isFloat({ min: 0 }),
  body("availableFrom").optional().isISO8601(),
  body("availableTo").optional().isISO8601(),
];

export const validateRentalRequest = [
  body("itemId").isMongoId(),
  body("startDate").isISO8601(),
  body("endDate").isISO8601(),
  body("days").isInt({ min: 1 }),
];
