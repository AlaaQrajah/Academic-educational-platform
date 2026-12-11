import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { ROLES, type Role } from "@repo/shared";
import { applyBasePlugins } from "./plugins";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "staff" },
    phone: { type: String, trim: true, default: "" },
    avatar: { type: String, default: "/images/avatar.png" },
    isActive: { type: Boolean, default: true },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, default: "", select: false },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, createdAt: -1 });
applyBasePlugins(userSchema);

export const UserModel =
  (mongoose.models.User as PaginateModel<IUser>) ||
  mongoose.model<IUser, PaginateModel<IUser>>("User", userSchema);
