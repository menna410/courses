import mongoose from "mongoose";

export const ROLES = {
  INSTRUCTOR: "instructor",
  STUDENT: "student",
};

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: [ROLES.INSTRUCTOR, ROLES.STUDENT],
      default: ROLES.STUDENT,
    },
  },
  { timestamps: true }
);

userSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

export const User = mongoose.model("User", userSchema);
