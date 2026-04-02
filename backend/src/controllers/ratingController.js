import { Course } from "../models/Course.js";
import { Enrollment } from "../models/Enrollment.js";
import { Rating } from "../models/Rating.js";
import { ROLES } from "../models/User.js";

async function recalcCourseRating(courseId) {
  const agg = await Rating.aggregate([
    { $match: { course: courseId } },
    { $group: { _id: null, avg: { $avg: "$value" }, count: { $sum: 1 } } },
  ]);
  const avg = agg.length ? Math.round(agg[0].avg * 10) / 10 : 0;
  const count = agg.length ? agg[0].count : 0;
  await Course.findByIdAndUpdate(courseId, {
    averageRating: avg,
    ratingCount: count,
  });
}

export async function rateCourse(req, res, next) {
  try {
    if (req.user.role !== ROLES.STUDENT) {
      return res.status(403).json({ message: "Only students can rate courses" });
    }
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    const enrolled = await Enrollment.findOne({
      student: req.user._id,
      course: course._id,
    });
    if (!enrolled) {
      return res.status(403).json({ message: "Enroll in the course before rating" });
    }
    const value = Number(req.body.value);
    await Rating.findOneAndUpdate(
      { user: req.user._id, course: course._id },
      { value },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    await recalcCourseRating(course._id);
    const updated = await Course.findById(course._id);
    res.json({
      averageRating: updated.averageRating,
      ratingCount: updated.ratingCount,
    });
  } catch (err) {
    next(err);
  }
}

export async function myRating(req, res, next) {
  try {
    const r = await Rating.findOne({
      user: req.user._id,
      course: req.params.courseId,
    }).lean();
    res.json(r ? { value: r.value } : null);
  } catch (err) {
    next(err);
  }
}
