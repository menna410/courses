import { Router } from "express";
import { body, param } from "express-validator";
import * as comment from "../controllers/commentController.js";
import { authenticate, loadUser, requireRole } from "../middleware/auth.js";
import { handleValidation } from "../middleware/validate.js";
import { ROLES } from "../models/User.js";

const router = Router();

router.get(
  "/lessons/:lessonId/comments",
  [param("lessonId").isMongoId()],
  handleValidation,
  comment.listComments
);

router.post(
  "/lessons/:lessonId/comments",
  authenticate,
  loadUser,
  requireRole(ROLES.STUDENT),
  [
    param("lessonId").isMongoId(),
    body("text").trim().notEmpty().isLength({ max: 2000 }),
  ],
  handleValidation,
  comment.createComment
);

export default router;
