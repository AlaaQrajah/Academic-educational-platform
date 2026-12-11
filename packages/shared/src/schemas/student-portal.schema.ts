import { z } from "zod";
import { PAYMENT_METHODS } from "../constants/index";
import type { CourseDTO } from "./course.schema";
import type { OrderDTO } from "./order.schema";
import type { StudentDTO } from "./student.schema";

export const studentEnrollSchema = z.object({
  courseId: z.string().min(1, "يرجى تحديد الدورة المطلوبة"),
});

export const toggleLessonSchema = z.object({
  lessonId: z.string().min(1, "يرجى تحديد الدرس"),
  completed: z.boolean().default(true),
});

export const studentCheckoutItemSchema = z.object({
  itemType: z.enum(["book", "product"]),
  itemId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20),
});

export const studentCheckoutSchema = z.object({
  shippingAddress: z.string().trim().min(5, "عنوان التوصيل مطلوب").max(300),
  paymentMethod: z.enum(PAYMENT_METHODS).default("card"),
  couponCode: z.string().trim().max(30).optional().default(""),
  notes: z.string().trim().max(500).optional().default(""),
  items: z.array(studentCheckoutItemSchema).min(1, "السلة فارغة"),
});

export const submitQuizSchema = z.object({
  answers: z.array(z.coerce.number().int().min(0)).min(1, "يرجى الإجابة عن سؤال واحد على الأقل"),
});

export type StudentEnrollInput = z.infer<typeof studentEnrollSchema>;
export type ToggleLessonInput = z.infer<typeof toggleLessonSchema>;
export type StudentCheckoutInput = z.infer<typeof studentCheckoutSchema>;
export type SubmitQuizInput = z.infer<typeof submitQuizSchema>;

export interface QuizAttemptResultDTO {
  score: number;
  correctCount: number;
  totalQuestions: number;
  passingScore: number;
  passed: boolean;
  certificate: CertificateDTO | null;
  details: Array<{
    questionId: string;
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
  }>;
}

export interface EnrollmentDTO {
  id: string;
  studentEmail: string;
  courseId: string;
  course?: CourseDTO | null;
  completedLessonIds: string[];
  progressPercent: number;
  quizScore?: number | null;
  quizPassed?: boolean;
  quizAttemptsCount?: number;
  status: "active" | "completed";
  enrolledAt: string;
  completedAt?: string | null;
}

export interface CertificateDTO {
  id: string;
  certificateCode: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  instructorName: string;
  issuedAt: string;
}

export interface StudentPortalOverviewDTO {
  student: StudentDTO | null;
  enrolledCourse: CourseDTO | null;
  enrollments: EnrollmentDTO[];
  certificatesCount: number;
  stats: {
    enrolledCoursesCount: number;
    coursesAvailable: number;
    booksAvailable: number;
    myOrdersCount: number;
    totalSpent: number;
  };
  recentOrders: OrderDTO[];
  recommendedCourses: CourseDTO[];
}

export interface InstructorOverviewDTO {
  teacherName: string;
  specialization: string;
  rating: number;
  stats: {
    myCoursesCount: number;
    totalStudentsCount: number;
    completedEnrollmentsCount: number;
    avgProgressPercent: number;
  };
  courses: CourseDTO[];
  recentEnrollments: Array<{
    id: string;
    studentName: string;
    studentEmail: string;
    courseTitle: string;
    progressPercent: number;
    status: "active" | "completed";
    enrolledAt: string;
  }>;
}
