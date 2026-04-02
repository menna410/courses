import { Router } from "express";
import { body, param } from "express-validator";
import * as rating from "../controllers/ratingController.js";
import { authenticate, loadUser, requireRole } from "../middleware/auth.js";
import { handleValidation } from "../middleware/validate.js";
import { ROLES } from "../models/User.js";

const router = Router();

router.post(
  "/courses/:courseId/rate",
  authenticate,
  loadUser,
  requireRole(ROLES.STUDENT),
  [
    param("courseId").isMongoId(),
    body("value").isInt({ min: 1, max: 5 }),
  ],
  handleValidation,
  rating.rateCourse
);

router.get(
  "/courses/:courseId/my-rating",
  authenticate,
  loadUser,
  [param("courseId").isMongoId()],
  handleValidation,
  rating.myRating
);

export default router;
