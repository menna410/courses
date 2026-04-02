import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import courseRoutes from "./routes/course.routes.js";
import courseLessonsRoutes from "./routes/courseLessons.routes.js";
import lessonByIdRoutes from "./routes/lessonById.routes.js";
import enrollmentRoutes from "./routes/enrollment.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import ratingRoutes from "./routes/rating.routes.js";
import * as courseController from "./controllers/courseController.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/categories", courseController.getCategories);

  app.use("/api/auth", authRoutes);
  app.use("/api/courses", courseRoutes);
  app.use("/api/courses/:courseId/lessons", courseLessonsRoutes);
  app.use("/api/lessons", lessonByIdRoutes);
  app.use("/api", enrollmentRoutes);
  app.use("/api", commentRoutes);
  app.use("/api", ratingRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
