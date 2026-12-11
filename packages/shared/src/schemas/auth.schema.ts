import { z } from "zod";
import { ROLES } from "../constants/index";

export const loginSchema = z.object({
  email: z.string().trim().email("البريد الإلكتروني غير صالح"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "الاسم يجب أن يكون حرفين على الأقل").max(100),
  email: z.string().trim().email("البريد الإلكتروني غير صالح"),
  password: z
    .string()
    .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل")
    .max(100),
  role: z.enum(ROLES).default("staff"),
  avatar: z.string().optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(100),
  email: z.string().trim().email("البريد الإلكتروني غير صالح"),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  avatar: z.string().optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(6, "كلمة المرور الحالية مطلوبة"),
    newPassword: z
      .string()
      .min(8, "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل"),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "كلمتا المرور غير متطابقتين",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("البريد الإلكتروني غير صالح"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10, "رمز الاستعادة غير صالح"),
    newPassword: z
      .string()
      .min(8, "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل"),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "كلمتا المرور غير متطابقتين",
    path: ["confirmPassword"],
  });

export const adminCreateUserSchema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(100),
  email: z.string().trim().email("البريد الإلكتروني غير صالح"),
  password: z.string().min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل"),
  role: z.enum(ROLES).default("staff"),
  phone: z.string().trim().max(30).optional().default(""),
  isActive: z.boolean().default(true),
});

export const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().optional(),
  role: z.enum(ROLES).optional(),
  phone: z.string().trim().max(30).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).optional().or(z.literal("")),
});

export const twoFactorLoginSchema = z.object({
  tempToken: z.string().min(10, "رمز الجلسة المؤقت غير صالح"),
  code: z.string().trim().length(6, "رمز التحقق الثنائي يجب أن يكون 6 أرقام"),
});

export const verifyTwoFactorSetupSchema = z.object({
  code: z.string().trim().length(6, "رمز التحقق الثنائي يجب أن يكون 6 أرقام"),
});

export const disableTwoFactorSchema = z.object({
  password: z.string().min(6, "كلمة المرور مطلوبة"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;
export type AdminUpdateUserInput = z.infer<typeof adminUpdateUserSchema>;
export type TwoFactorLoginInput = z.infer<typeof twoFactorLoginSchema>;
export type VerifyTwoFactorSetupInput = z.infer<typeof verifyTwoFactorSetupSchema>;
export type DisableTwoFactorInput = z.infer<typeof disableTwoFactorSchema>;

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: (typeof ROLES)[number];
  phone?: string;
  avatar?: string;
  isActive: boolean;
  twoFactorEnabled?: boolean;
  createdAt: string;
}

export interface AuditLogDTO {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  entityName: string;
  actorName: string;
  createdAt: string;
}
