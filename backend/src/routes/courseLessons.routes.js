import { Router } from "express";
import { body, param } from "express-validator";
import * as lesson from "../controllers/lessonController.js";
import { authenticate, loadUser, requireRole } from "../middleware/auth.js";
import { handleValidation } from "../middleware/validate.js";
import { ROLES } from "../models/User.js";

const router = Router({ mergeParams: true });

router.post(
  "/",
  authenticate,
  loadUser,
  requireRole(ROLES.INSTRUCTOR),
  [
    param("courseId").isMongoId(),
    body("title").trim().notEmpty(),
    body("content").optional().isString(),
    body("order").optional().isInt({ min: 0 }),
  ],
  handleValidation,
  lesson.createLesson
);

export default router;
