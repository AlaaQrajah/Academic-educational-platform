import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { applyBasePlugins } from "./plugins";

export interface IAuditLog extends Document {
  action: string;
  entityType: string;
  entityId?: string;
  entityName: string;
  actorId?: mongoose.Types.ObjectId;
  actorName: string;
  createdAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    action: { type: String, required: true, trim: true },
    entityType: { type: String, required: true, trim: true, index: true },
    entityId: { type: String, default: "" },
    entityName: { type: String, required: true, trim: true },
    actorId: { type: Schema.Types.ObjectId, ref: "User" },
    actorName: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditLogSchema.index({ createdAt: -1 });
applyBasePlugins(auditLogSchema);

export const AuditLogModel =
  (mongoose.models.AuditLog as PaginateModel<IAuditLog>) ||
  mongoose.model<IAuditLog, PaginateModel<IAuditLog>>("AuditLog", auditLogSchema);
