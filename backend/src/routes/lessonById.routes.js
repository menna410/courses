import { Router } from "express";
import { body, param } from "express-validator";
import * as lesson from "../controllers/lessonController.js";
import { authenticate, loadUser, requireRole } from "../middleware/auth.js";
import { handleValidation } from "../middleware/validate.js";
import { ROLES } from "../models/User.js";

const router = Router();

router.put(
  "/:id",
  authenticate,
  loadUser,
  requireRole(ROLES.INSTRUCTOR),
  [
    param("id").isMongoId(),
    body("title").optional().trim().notEmpty(),
    body("content").optional().isString(),
    body("order").optional().isInt({ min: 0 }),
  ],
  handleValidation,
  lesson.updateLesson
);

router.delete(
  "/:id",
  authenticate,
  loadUser,
  requireRole(ROLES.INSTRUCTOR),
  [param("id").isMongoId()],
  handleValidation,
  lesson.deleteLesson
);

export default router;
