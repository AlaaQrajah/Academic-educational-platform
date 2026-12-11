import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { STUDENT_STATUSES, type StudentStatus } from "@repo/shared";
import { applyBasePlugins } from "./plugins";

export interface IStudent extends Document {
  studentCode: string;
  name: string;
  email: string;
  phone: string;
  courseId?: mongoose.Types.ObjectId | null;
  courseName: string;
  status: StudentStatus;
  avatar: string;
  notes: string;
  totalPaid: number;
  enrolledAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>(
  {
    studentCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", default: null, index: true },
    courseName: { type: String, default: "", trim: true },
    status: { type: String, enum: STUDENT_STATUSES, default: "active", index: true },
    avatar: { type: String, default: "" },
    notes: { type: String, default: "" },
    totalPaid: { type: Number, default: 0, min: 0 },
    enrolledAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

studentSchema.index({ name: "text", email: "text", studentCode: "text", phone: "text" });
studentSchema.index({ createdAt: -1 });
applyBasePlugins(studentSchema);

export const StudentModel =
  (mongoose.models.Student as PaginateModel<IStudent>) ||
  mongoose.model<IStudent, PaginateModel<IStudent>>("Student", studentSchema);
