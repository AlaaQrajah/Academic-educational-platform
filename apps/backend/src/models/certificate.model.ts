import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { applyBasePlugins } from "./plugins";

export interface ICertificate extends Document {
  certificateCode: string;
  studentName: string;
  studentEmail: string;
  courseId: mongoose.Types.ObjectId;
  courseTitle: string;
  instructorName: string;
  issuedAt: Date;
  createdAt: Date;
}

const certificateSchema = new Schema<ICertificate>(
  {
    certificateCode: { type: String, required: true, unique: true, trim: true },
    studentName: { type: String, required: true, trim: true },
    studentEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    courseTitle: { type: String, required: true, trim: true },
    instructorName: { type: String, default: "منصة CloudSoft", trim: true },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

certificateSchema.index({ studentEmail: 1, courseId: 1 }, { unique: true });
applyBasePlugins(certificateSchema);

export const CertificateModel =
  (mongoose.models.Certificate as PaginateModel<ICertificate>) ||
  mongoose.model<ICertificate, PaginateModel<ICertificate>>(
    "Certificate",
    certificateSchema
  );
