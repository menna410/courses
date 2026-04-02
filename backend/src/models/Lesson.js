import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, default: "" },
    order: { type: Number, default: 0 },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

lessonSchema.index({ course: 1, order: 1 });

export const Lesson = mongoose.model("Lesson", lessonSchema);
