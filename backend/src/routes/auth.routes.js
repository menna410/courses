import { Router } from "express";
import { body } from "express-validator";
import * as auth from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { handleValidation } from "../middleware/validate.js";
import { ROLES } from "../models/User.js";

const router = Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
    body("role")
      .optional()
      .isIn([ROLES.STUDENT, ROLES.INSTRUCTOR])
      .withMessage("Invalid role"),
  ],
  handleValidation,
  auth.register
);

router.post(
  "/login",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").notEmpty(),
  ],
  handleValidation,
  auth.login
);

router.get("/me", authenticate, auth.me);

export default router;
