import { z } from "zod";
import { COURSE_STATUSES } from "../constants/index";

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
  createdAt: string;
  updatedAt: string;
}
