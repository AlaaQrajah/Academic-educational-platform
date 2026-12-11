import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import {
  COURSE_STATUSES,
  type CourseLessonDTO,
  type CourseQuizDTO,
  type CourseStatus,
  type QuizQuestionDTO,
} from "@repo/shared";
import { applyBasePlugins } from "./plugins";

export interface ICourse extends Document {
  title: string;
  description: string;
  thumbnail: string;
  teacherId: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  price: number;
  durationHours: number;
  enrolledCount: number;
  status: CourseStatus;
  lessons: CourseLessonDTO[];
  quiz: CourseQuizDTO;
  createdAt: Date;
  updatedAt: Date;
}

const lessonSubSchema = new Schema<CourseLessonDTO>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    durationMinutes: { type: Number, default: 15, min: 1 },
    videoUrl: { type: String, default: "" },
    content: { type: String, default: "" },
    order: { type: Number, default: 1 },
  },
  { _id: false }
);

const quizQuestionSubSchema = new Schema<QuizQuestionDTO>(
  {
    id: { type: String, required: true },
    question: { type: String, required: true, trim: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const courseQuizSubSchema = new Schema<CourseQuizDTO>(
  {
    title: { type: String, default: "اختبار إتمام الدورة" },
    passingScore: { type: Number, default: 70, min: 10, max: 100 },
    isRequiredForCertificate: { type: Boolean, default: false },
    questions: { type: [quizQuestionSubSchema], default: [] },
  },
  { _id: false }
);

const courseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    teacherId: { type: Schema.Types.ObjectId, ref: "Teacher", required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    durationHours: { type: Number, required: true, min: 1 },
    enrolledCount: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: COURSE_STATUSES, default: "published", index: true },
    lessons: { type: [lessonSubSchema], default: [] },
    quiz: {
      type: courseQuizSubSchema,
      default: () => ({
        title: "اختبار إتمام الدورة",
        passingScore: 70,
        isRequiredForCertificate: false,
        questions: [],
      }),
    },
  },
  { timestamps: true }
);

courseSchema.index({ title: "text", description: "text" });
applyBasePlugins(courseSchema);

export const CourseModel =
  (mongoose.models.Course as PaginateModel<ICourse>) ||
  mongoose.model<ICourse, PaginateModel<ICourse>>("Course", courseSchema);
