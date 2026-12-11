import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { applyBasePlugins } from "./plugins";

export interface IEnrollment extends Document {
  studentId?: mongoose.Types.ObjectId | null;
  studentEmail: string;
  courseId: mongoose.Types.ObjectId;
  completedLessonIds: string[];
  progressPercent: number;
  quizScore?: number | null;
  quizPassed: boolean;
  quizAttemptsCount: number;
  status: "active" | "completed";
  enrolledAt: Date;
  completedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const enrollmentSchema = new Schema<IEnrollment>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "Student", default: null, index: true },
    studentEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    completedLessonIds: { type: [String], default: [] },
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },
    quizScore: { type: Number, default: null },
    quizPassed: { type: Boolean, default: false },
    quizAttemptsCount: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ["active", "completed"], default: "active" },
    enrolledAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

enrollmentSchema.index({ studentEmail: 1, courseId: 1 }, { unique: true });
applyBasePlugins(enrollmentSchema);

export const EnrollmentModel =
  (mongoose.models.Enrollment as PaginateModel<IEnrollment>) ||
  mongoose.model<IEnrollment, PaginateModel<IEnrollment>>("Enrollment", enrollmentSchema);
