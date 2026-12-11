import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { NOTIFICATION_TYPES, type NotificationType } from "@repo/shared";
import { applyBasePlugins } from "./plugins";

export interface INotification extends Document {
  title: string;
  message: string;
  type: NotificationType;
  channel: "system" | "message" | "email" | "alert";
  isRead: boolean;
  link: string;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    type: { type: String, enum: NOTIFICATION_TYPES, default: "info" },
    channel: {
      type: String,
      enum: ["system", "message", "email", "alert"],
      default: "system",
      index: true,
    },
    isRead: { type: Boolean, default: false, index: true },
    link: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

notificationSchema.index({ createdAt: -1 });
applyBasePlugins(notificationSchema);

export const NotificationModel =
  (mongoose.models.Notification as PaginateModel<INotification>) ||
  mongoose.model<INotification, PaginateModel<INotification>>(
    "Notification",
    notificationSchema
  );
