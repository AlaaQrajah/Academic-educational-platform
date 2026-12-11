import { z } from "zod";
import { TEACHER_STATUSES } from "../constants/index";

export const teacherSchema = z.object({
  name: z.string().trim().min(2, "اسم المدرس مطلوب").max(100),
  email: z.string().trim().email("البريد الإلكتروني غير صالح"),
  phone: z.string().trim().min(7, "رقم الهاتف غير صالح").max(25),
  specialization: z.string().trim().min(2, "التخصص مطلوب").max(100),
  qualification: z.string().trim().min(2, "المؤهل العلمي مطلوب").max(120),
  rating: z.coerce.number().min(0).max(5).default(4.8),
  coursesCount: z.coerce.number().int().min(0).default(0),
  status: z.enum(TEACHER_STATUSES).default("active"),
  avatar: z.string().optional().default(""),
  bio: z.string().trim().max(1000).optional().default(""),
});

export const createTeacherSchema = teacherSchema;
export const updateTeacherSchema = teacherSchema.partial();

export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
export type UpdateTeacherInput = z.infer<typeof updateTeacherSchema>;

export interface TeacherDTO {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  qualification: string;
  rating: number;
  coursesCount: number;
  status: (typeof TEACHER_STATUSES)[number];
  avatar: string;
  bio: string;
  createdAt: string;
  updatedAt: string;
}
