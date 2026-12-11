import { z } from "zod";
import { PAYMENT_METHODS } from "../constants/index";
import type { CourseDTO } from "./course.schema";
import type { OrderDTO } from "./order.schema";
import type { StudentDTO } from "./student.schema";

export const studentEnrollSchema = z.object({
  courseId: z.string().min(1, "يرجى تحديد الدورة المطلوبة"),
});

export const studentCheckoutItemSchema = z.object({
  itemType: z.enum(["book", "product"]),
  itemId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20),
});

export const studentCheckoutSchema = z.object({
  shippingAddress: z.string().trim().min(5, "عنوان التوصيل مطلوب").max(300),
  paymentMethod: z.enum(PAYMENT_METHODS).default("card"),
  notes: z.string().trim().max(500).optional().default(""),
  items: z.array(studentCheckoutItemSchema).min(1, "السلة فارغة"),
});

export type StudentEnrollInput = z.infer<typeof studentEnrollSchema>;
export type StudentCheckoutInput = z.infer<typeof studentCheckoutSchema>;

export interface StudentPortalOverviewDTO {
  student: StudentDTO | null;
  enrolledCourse: CourseDTO | null;
  stats: {
    coursesAvailable: number;
    booksAvailable: number;
    myOrdersCount: number;
    totalSpent: number;
  };
  recentOrders: OrderDTO[];
  recommendedCourses: CourseDTO[];
}
