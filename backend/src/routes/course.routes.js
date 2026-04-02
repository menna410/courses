import { Router } from "express";
import { body, param } from "express-validator";
import * as course from "../controllers/courseController.js";
import { authenticate, loadUser, requireRole } from "../middleware/auth.js";
import { handleValidation } from "../middleware/validate.js";
import { ROLES } from "../models/User.js";

const router = Router();

router.get("/", course.listCourses);
router.get("/categories", course.getCategories);
router.get(
  "/instructor/mine",
  authenticate,
  loadUser,
  requireRole(ROLES.INSTRUCTOR),
  course.myCourses
);

router.get(
  "/:id",
  [param("id").isMongoId().withMessage("Invalid course id")],
  handleValidation,
  course.getCourse
);

router.post(
  "/",
  authenticate,
  loadUser,
  requireRole(ROLES.INSTRUCTOR),
  [
    body("title").trim().notEmpty(),
    body("description").optional().isString(),
    body("category").optional().trim().isString(),
  ],
  handleValidation,
  course.createCourse
);

router.put(
  "/:id",
  authenticate,
  loadUser,
  requireRole(ROLES.INSTRUCTOR),
  [
    param("id").isMongoId(),
    body("title").optional().trim().notEmpty(),
    body("description").optional().isString(),
    body("category").optional().trim(),
  ],
  handleValidation,
  course.updateCourse
);

router.delete(
  "/:id",
  authenticate,
  loadUser,
  requireRole(ROLES.INSTRUCTOR),
  [param("id").isMongoId()],
  handleValidation,
  course.deleteCourse
);

export default router;
