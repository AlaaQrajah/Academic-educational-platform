import { z } from "zod";
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from "../constants/index";

export const orderItemSchema = z.object({
  itemType: z.enum(["product", "book", "course"]),
  itemId: z.string().optional(),
  title: z.string().trim().min(1, "اسم العنصر مطلوب"),
  quantity: z.coerce.number().int().min(1),
  unitPrice: z.coerce.number().min(0),
});

export const orderSchema = z.object({
  orderNumber: z.string().trim().optional(),
  customerName: z.string().trim().min(2, "اسم العميل مطلوب").max(100),
  customerEmail: z.string().trim().email("البريد الإلكتروني غير صالح"),
  customerPhone: z.string().trim().min(7, "رقم الهاتف غير صالح").max(25),
  shippingAddress: z.string().trim().min(3, "عنوان الشحن مطلوب").max(300),
  items: z.array(orderItemSchema).min(1, "يجب إضافة عنصر واحد على الأقل"),
  paymentMethod: z.enum(PAYMENT_METHODS).default("card"),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional().default("pending"),
  paymentReference: z.string().trim().optional().default(""),
  couponCode: z.string().trim().optional().default(""),
  subtotalAmount: z.coerce.number().min(0).optional(),
  discountAmount: z.coerce.number().min(0).optional().default(0),
  status: z.enum(ORDER_STATUSES).default("pending"),
  notes: z.string().trim().max(500).optional().default(""),
});

export const createOrderSchema = orderSchema;
export const updateOrderSchema = orderSchema.partial();
export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export type OrderItemInput = z.infer<typeof orderItemSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export interface OrderDTO {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItemInput[];
  subtotalAmount?: number;
  discountAmount?: number;
  couponCode?: string;
  totalAmount: number;
  paymentMethod: (typeof PAYMENT_METHODS)[number];
  paymentStatus?: (typeof PAYMENT_STATUSES)[number];
  paymentReference?: string;
  status: (typeof ORDER_STATUSES)[number];
  notes: string;
  createdAt: string;
  updatedAt: string;
}
