import { Comment } from "../models/Comment.js";
import { Enrollment } from "../models/Enrollment.js";
import { Lesson } from "../models/Lesson.js";
import { ROLES } from "../models/User.js";

export async function listComments(req, res, next) {
  try {
    const comments = await Comment.find({ lesson: req.params.lessonId })
      .populate("author", "name email role")
      .sort({ createdAt: -1 })
      .lean();
    res.json(comments);
  } catch (err) {
    next(err);
  }
}

export async function createComment(req, res, next) {
  try {
    if (req.user.role !== ROLES.STUDENT) {
      return res.status(403).json({ message: "Only students can comment on lessons" });
    }
    const lesson = await Lesson.findById(req.params.lessonId).populate("course");
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }
    const enrolled = await Enrollment.findOne({
      student: req.user._id,
      course: lesson.course._id,
    });
    if (!enrolled) {
      return res.status(403).json({ message: "Enroll in the course to comment" });
    }
    const comment = await Comment.create({
      text: req.body.text,
      author: req.user._id,
      lesson: lesson._id,
    });
    await comment.populate("author", "name email role");
    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
}
