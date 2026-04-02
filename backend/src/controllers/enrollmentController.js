import { Course } from "../models/Course.js";
import { Enrollment } from "../models/Enrollment.js";
import { Lesson } from "../models/Lesson.js";
import { ROLES } from "../models/User.js";

export async function enroll(req, res, next) {
  try {
    if (req.user.role !== ROLES.STUDENT) {
      return res.status(403).json({ message: "Only students can enroll" });
    }
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    if (course.instructor.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot enroll in your own course" });
    }
    const lessons = await Lesson.find({ course: course._id }).sort({ order: 1 });
    const lessonProgress = lessons.map((l) => ({
      lesson: l._id,
      completed: false,
    }));
    let enrollment;
    try {
      enrollment = await Enrollment.create({
        student: req.user._id,
        course: course._id,
        lessonProgress,
      });
    } catch (e) {
      if (e.code === 11000) {
        return res.status(409).json({ message: "Already enrolled in this course" });
      }
      throw e;
    }
    await enrollment.populate("course");
    res.status(201).json(enrollment);
  } catch (err) {
    next(err);
  }
}

export async function myEnrollments(req, res, next) {
  try {
    const list = await Enrollment.find({ student: req.user._id })
      .populate("course", "title description category averageRating instructor")
      .sort({ createdAt: -1 });
    const populated = await Promise.all(
      list.map(async (e) => {
        const doc = e.toObject();
        const courseId = e.course._id;
        const lessons = await Lesson.find({ course: courseId }).sort({ order: 1 });
        const total = lessons.length;
        const completed = e.lessonProgress.filter((p) => p.completed).length;
        doc.progressPercent = total === 0 ? 0 : Math.round((completed / total) * 100);
        doc.lessonCount = total;
        return doc;
      })
    );
    res.json(populated);
  } catch (err) {
    next(err);
  }
}

export async function updateProgress(req, res, next) {
  try {
    if (req.user.role !== ROLES.STUDENT) {
      return res.status(403).json({ message: "Only students can update progress" });
    }
    const { lessonId, completed } = req.body;
    const enrollment = await Enrollment.findOne({
      _id: req.params.id,
      student: req.user._id,
    });
    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }
    const entry = enrollment.lessonProgress.find(
      (p) => p.lesson.toString() === lessonId
    );
    if (!entry) {
      return res.status(400).json({ message: "Lesson not part of this enrollment" });
    }
    entry.completed = Boolean(completed);
    await enrollment.save();
    res.json(enrollment);
  } catch (err) {
    next(err);
  }
}

export async function getEnrollmentForCourse(req, res, next) {
  try {
    const enrollment = await Enrollment.findOne({
      course: req.params.courseId,
      student: req.user._id,
    });
    res.json(enrollment || null);
  } catch (err) {
    next(err);
  }
}
