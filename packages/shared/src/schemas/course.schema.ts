import { z } from "zod";
import { COURSE_STATUSES } from "../constants/index";

export const courseLessonSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "عنوان الدرس مطلوب").max(150),
  durationMinutes: z.coerce.number().int().min(1).default(15),
  videoUrl: z.string().trim().optional().default(""),
  content: z.string().trim().max(5000).optional().default(""),
  order: z.coerce.number().int().min(1).default(1),
});

export type CourseLessonInput = z.infer<typeof courseLessonSchema>;

export interface CourseLessonDTO {
  id: string;
  title: string;
  durationMinutes: number;
  videoUrl: string;
  content: string;
  order: number;
}

export const quizQuestionSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(3, "نص السؤال مطلوب").max(400),
  options: z.array(z.string().trim().min(1)).min(2, "يجب توفير خيارين على الأقل").max(6),
  correctIndex: z.coerce.number().int().min(0).default(0),
  explanation: z.string().trim().max(500).optional().default(""),
});

export const courseQuizSchema = z.object({
  title: z.string().trim().min(2).max(150).default("اختبار إتمام الدورة"),
  passingScore: z.coerce.number().min(10).max(100).default(70),
  isRequiredForCertificate: z.boolean().default(false),
  questions: z.array(quizQuestionSchema).optional().default([]),
});

export type QuizQuestionInput = z.infer<typeof quizQuestionSchema>;
export type CourseQuizInput = z.infer<typeof courseQuizSchema>;

export interface QuizQuestionDTO {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseQuizDTO {
  title: string;
  passingScore: number;
  isRequiredForCertificate: boolean;
  questions: QuizQuestionDTO[];
}

export const createLessonQuestionSchema = z.object({
  lessonId: z.string().min(1, "يرجى تحديد الدرس"),
  question: z.string().trim().min(3, "يرجى كتابة السؤال").max(1000),
});

export const replyLessonQuestionSchema = z.object({
  body: z.string().trim().min(2, "يرجى كتابة الرد").max(1500),
  isResolved: z.boolean().optional(),
});

export interface LessonReplyDTO {
  id: string;
  authorName: string;
  authorRole: string;
  body: string;
  createdAt: string;
}

export interface LessonQuestionDTO {
  id: string;
  courseId: string;
  lessonId: string;
  authorName: string;
  authorEmail: string;
  question: string;
  isResolved: boolean;
  replies: LessonReplyDTO[];
  createdAt: string;
}

export const courseSchema = z.object({
  title: z.string().trim().min(3, "عنوان الدورة مطلوب").max(150),
  description: z.string().trim().max(2000).optional().default(""),
  thumbnail: z.string().optional().default(""),
  teacherId: z.string().min(1, "يرجى اختيار المدرس"),
  categoryId: z.string().min(1, "يرجى اختيار التصنيف"),
  price: z.coerce.number().min(0, "السعر يجب أن يكون صفراً أو أكثر"),
  durationHours: z.coerce.number().min(1, "مدة الدورة مطلوبة"),
  enrolledCount: z.coerce.number().int().min(0).default(0),
  status: z.enum(COURSE_STATUSES).default("published"),
  lessons: z.array(courseLessonSchema).optional().default([]),
  quiz: courseQuizSchema.optional(),
});

export const createCourseSchema = courseSchema;
export const updateCourseSchema = courseSchema.partial();

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;

export interface CourseDTO {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  teacherId: string;
  teacherName?: string;
  categoryId: string;
  categoryName?: string;
  price: number;
  durationHours: number;
  enrolledCount: number;
  status: (typeof COURSE_STATUSES)[number];
  lessons: CourseLessonDTO[];
  quiz?: CourseQuizDTO;
  createdAt: string;
  updatedAt: string;
}
