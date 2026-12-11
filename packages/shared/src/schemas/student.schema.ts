import { z } from "zod";
import { STUDENT_STATUSES } from "../constants/index";

export const studentSchema = z.object({
  studentCode: z.string().trim().min(2, "رقم الطالب مطلوب").max(30),
  name: z.string().trim().min(2, "اسم الطالب مطلوب").max(100),
  email: z.string().trim().email("البريد الإلكتروني غير صالح"),
  phone: z.string().trim().min(7, "رقم الهاتف غير صالح").max(25),
  courseId: z.string().optional().nullable(),
  courseName: z.string().trim().max(120).optional().default(""),
  status: z.enum(STUDENT_STATUSES).default("active"),
  avatar: z.string().optional().default(""),
  notes: z.string().trim().max(1000).optional().default(""),
  enrolledAt: z.string().optional(),
  totalPaid: z.coerce.number().min(0).default(0),
});

export const createStudentSchema = studentSchema;
export const updateStudentSchema = studentSchema.partial();

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;

export interface StudentDTO {
  id: string;
  studentCode: string;
  name: string;
  email: string;
  phone: string;
  courseId?: string | null;
  courseName: string;
  status: (typeof STUDENT_STATUSES)[number];
  avatar: string;
  notes: string;
  totalPaid: number;
  enrolledAt: string;
  createdAt: string;
  updatedAt: string;
}
