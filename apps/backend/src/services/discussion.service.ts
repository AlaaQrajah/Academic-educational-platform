import { nanoid } from "nanoid";
import { CourseModel, LessonQuestionModel, NotificationModel } from "@/models";
import { AppError } from "@/utils/api-error";
import type { JwtPayload } from "@/utils/crypto";

export const discussionService = {
  async listByCourse(courseId: string, lessonId?: string) {
    const filter: Record<string, unknown> = { courseId };
    if (lessonId) {
      filter.lessonId = lessonId;
    }
    const docs = await LessonQuestionModel.find(filter).sort({ createdAt: -1 }).limit(50);
    return docs.map((d) => d.toJSON());
  },

  async askQuestion(
    courseId: string,
    lessonId: string,
    question: string,
    user: JwtPayload
  ) {
    const course = await CourseModel.findById(courseId).lean();
    if (!course) throw AppError.notFound("الدورة غير موجودة");

    const created = await LessonQuestionModel.create({
      courseId,
      lessonId,
      authorName: user.name,
      authorEmail: user.email,
      question,
      isResolved: false,
      replies: [],
    });

    await NotificationModel.create({
      title: `سؤال جديد في دورة ${course.title}`,
      message: `طرح ${user.name} سؤالاً جديداً: ${question.slice(0, 80)}`,
      type: "message",
      channel: "system",
      isRead: false,
      link: user.role === "student" ? "/instructor/courses" : `/courses`,
    });

    return created.toJSON();
  },

  async replyQuestion(
    courseId: string,
    questionId: string,
    body: string,
    user: JwtPayload,
    isResolved?: boolean
  ) {
    const doc = await LessonQuestionModel.findOne({ _id: questionId, courseId });
    if (!doc) throw AppError.notFound("السؤال غير موجود");

    doc.replies.push({
      id: `rep-${nanoid(6)}`,
      authorName: user.name,
      authorRole: user.role,
      body,
      createdAt: new Date(),
    });

    if (typeof isResolved === "boolean") {
      doc.isResolved = isResolved;
    } else if (user.role === "instructor" || user.role === "admin" || user.role === "manager") {
      doc.isResolved = true;
    }

    await doc.save();
    return doc.toJSON();
  },
};
