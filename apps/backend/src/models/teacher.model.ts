import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { TEACHER_STATUSES, type TeacherStatus } from "@repo/shared";
import { applyBasePlugins } from "./plugins";

export interface ITeacher extends Document {
  name: string;
  email: string;
  phone: string;
  specialization: string;
  qualification: string;
  rating: number;
  coursesCount: number;
  status: TeacherStatus;
  avatar: string;
  bio: string;
  createdAt: Date;
  updatedAt: Date;
}

const teacherSchema = new Schema<ITeacher>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    specialization: { type: String, required: true, trim: true },
    qualification: { type: String, required: true, trim: true },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    coursesCount: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: TEACHER_STATUSES, default: "active", index: true },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "" },
  },
  { timestamps: true }
);

teacherSchema.index({ name: "text", specialization: "text", email: "text" });
applyBasePlugins(teacherSchema);

export const TeacherModel =
  (mongoose.models.Teacher as PaginateModel<ITeacher>) ||
  mongoose.model<ITeacher, PaginateModel<ITeacher>>("Teacher", teacherSchema);
