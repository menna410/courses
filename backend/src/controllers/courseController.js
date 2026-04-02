import mongoose from "mongoose";
import { Course } from "../models/Course.js";
import { Lesson } from "../models/Lesson.js";
import { ROLES } from "../models/User.js";

export async function listCourses(req, res, next) {
  try {
    const { search, category } = req.query;
    const parts = [];

    if (category && String(category).trim()) {
      parts.push({
        category: new RegExp(`^${escapeRegex(String(category).trim())}$`, "i"),
      });
    }

    if (search && String(search).trim()) {
      const s = escapeRegex(String(search).trim());
      parts.push({
        $or: [
          { title: new RegExp(s, "i") },
          { description: new RegExp(s, "i") },
          { category: new RegExp(s, "i") },
        ],
      });
    }

    const filter = parts.length === 0 ? {} : parts.length === 1 ? parts[0] : { $and: parts };

    const courses = await Course.find(filter)
      .populate("instructor", "name email")
      .sort({ createdAt: -1 })
      .lean({ virtuals: true });
    res.json(courses);
  } catch (err) {
    next(err);
  }
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getCategories(req, res, next) {
  try {
    const cats = await Course.distinct("category");
    res.json(cats.sort((a, b) => a.localeCompare(b)));
  } catch (err) {
    next(err);
  }
}

export async function myCourses(req, res, next) {
  try {
    const courses = await Course.find({ instructor: req.user._id })
      .populate("instructor", "name email")
      .sort({ createdAt: -1 })
      .lean({ virtuals: true });
    res.json(courses);
  } catch (err) {
    next(err);
  }
}

export async function getCourse(req, res, next) {
  try {
    const course = await Course.findById(req.params.id).populate(
      "instructor",
      "name email"
    );
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    const lessons = await Lesson.find({ course: course._id })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    res.json({ ...course.toObject(), lessons });
  } catch (err) {
    next(err);
  }
}

export async function createCourse(req, res, next) {
  try {
    if (req.user.role !== ROLES.INSTRUCTOR) {
      return res.status(403).json({ message: "Only instructors can create courses" });
    }
    const course = await Course.create({
      ...req.body,
      instructor: req.user._id,
    });
    await course.populate("instructor", "name email");
    res.status(201).json(course);
  } catch (err) {
    next(err);
  }
}

export async function updateCourse(req, res, next) {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed to edit this course" });
    }
    Object.assign(course, req.body);
    await course.save();
    await course.populate("instructor", "name email");
    res.json(course);
  } catch (err) {
    next(err);
  }
}

export async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed to delete this course" });
    }
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      await Lesson.deleteMany({ course: course._id }, { session });
      await course.deleteOne({ session });
      await session.commitTransaction();
    } catch (e) {
      await session.abortTransaction();
      throw e;
    } finally {
      session.endSession();
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
