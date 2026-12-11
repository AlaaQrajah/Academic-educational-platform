import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { applyBasePlugins } from "./plugins";

export interface ILessonReply {
  id: string;
  authorName: string;
  authorRole: string;
  body: string;
  createdAt: Date;
}

export interface ILessonQuestion extends Document {
  courseId: mongoose.Types.ObjectId;
  lessonId: string;
  authorName: string;
  authorEmail: string;
  question: string;
  isResolved: boolean;
  replies: ILessonReply[];
  createdAt: Date;
  updatedAt: Date;
}

const replySubSchema = new Schema<ILessonReply>(
  {
    id: { type: String, required: true },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, required: true },
    body: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const lessonQuestionSchema = new Schema<ILessonQuestion>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    lessonId: { type: String, required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    authorEmail: { type: String, required: true, lowercase: true, trim: true },
    question: { type: String, required: true, trim: true },
    isResolved: { type: Boolean, default: false },
    replies: { type: [replySubSchema], default: [] },
  },
  { timestamps: true }
);

lessonQuestionSchema.index({ courseId: 1, lessonId: 1, createdAt: -1 });
applyBasePlugins(lessonQuestionSchema);

export const LessonQuestionModel =
  (mongoose.models.LessonQuestion as PaginateModel<ILessonQuestion>) ||
  mongoose.model<ILessonQuestion, PaginateModel<ILessonQuestion>>(
    "LessonQuestion",
    lessonQuestionSchema
  );
