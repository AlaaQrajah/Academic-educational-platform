import { z } from "zod";
import { NOTIFICATION_TYPES } from "../constants/index";

export const notificationSchema = z.object({
  title: z.string().trim().min(2).max(150),
  message: z.string().trim().min(2).max(1000),
  type: z.enum(NOTIFICATION_TYPES).default("info"),
  channel: z.enum(["system", "message", "email", "alert"]).default("system"),
  isRead: z.boolean().default(false),
  link: z.string().optional().default(""),
});

export type CreateNotificationInput = z.infer<typeof notificationSchema>;

export interface NotificationDTO {
  id: string;
  title: string;
  message: string;
  type: (typeof NOTIFICATION_TYPES)[number];
  channel: "system" | "message" | "email" | "alert";
  isRead: boolean;
  link: string;
  createdAt: string;
}
