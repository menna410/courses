import { Router } from "express";
import { body, param } from "express-validator";
import * as enrollment from "../controllers/enrollmentController.js";
import { authenticate, loadUser, requireRole } from "../middleware/auth.js";
import { handleValidation } from "../middleware/validate.js";
import { ROLES } from "../models/User.js";

const router = Router();

router.post(
  "/courses/:courseId/enroll",
  authenticate,
  loadUser,
  requireRole(ROLES.STUDENT),
  [param("courseId").isMongoId()],
  handleValidation,
  enrollment.enroll
);

router.get(
  "/enrollments/me",
  authenticate,
  loadUser,
  requireRole(ROLES.STUDENT),
  enrollment.myEnrollments
);

router.get(
  "/courses/:courseId/enrollment",
  authenticate,
  loadUser,
  [param("courseId").isMongoId()],
  handleValidation,
  enrollment.getEnrollmentForCourse
);

router.patch(
  "/enrollments/:id/progress",
  authenticate,
  loadUser,
  requireRole(ROLES.STUDENT),
  [
    param("id").isMongoId(),
    body("lessonId").isMongoId(),
    body("completed").isBoolean(),
  ],
  handleValidation,
  enrollment.updateProgress
);

export default router;
