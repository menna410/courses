import { Course } from "../models/Course.js";
import { Lesson } from "../models/Lesson.js";
import { ROLES } from "../models/User.js";

async function assertInstructorOwnsCourse(userId, courseId) {
  const course = await Course.findById(courseId);
  if (!course) {
    const err = new Error("Course not found");
    err.statusCode = 404;
    throw err;
  }
  if (course.instructor.toString() !== userId.toString()) {
    const err = new Error("Not allowed to modify this course");
    err.statusCode = 403;
    throw err;
  }
  return course;
}

export async function createLesson(req, res, next) {
  try {
    if (req.user.role !== ROLES.INSTRUCTOR) {
      return res.status(403).json({ message: "Only instructors can create lessons" });
    }
    const { courseId } = req.params;
    await assertInstructorOwnsCourse(req.user._id, courseId);
    const lesson = await Lesson.create({
      ...req.body,
      course: courseId,
    });
    res.status(201).json(lesson);
  } catch (err) {
    next(err);
  }
}

export async function updateLesson(req, res, next) {
  try {
    if (req.user.role !== ROLES.INSTRUCTOR) {
      return res.status(403).json({ message: "Only instructors can update lessons" });
    }
    const lesson = await Lesson.findById(req.params.id).populate("course");
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }
    if (lesson.course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed to edit this lesson" });
    }
    const { title, content, order } = req.body;
    if (title !== undefined) lesson.title = title;
    if (content !== undefined) lesson.content = content;
    if (order !== undefined) lesson.order = order;
    await lesson.save();
    res.json(lesson);
  } catch (err) {
    next(err);
  }
}

export async function deleteLesson(req, res, next) {
  try {
    if (req.user.role !== ROLES.INSTRUCTOR) {
      return res.status(403).json({ message: "Only instructors can delete lessons" });
    }
    const lesson = await Lesson.findById(req.params.id).populate("course");
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }
    if (lesson.course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed to delete this lesson" });
    }
    await lesson.deleteOne();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
