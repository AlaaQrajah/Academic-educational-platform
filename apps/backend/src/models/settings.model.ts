import mongoose, { Schema, type Document, type Model } from "mongoose";
import { CURRENCIES, type Currency } from "@repo/shared";
import { applyBasePlugins } from "./plugins";

export interface IPlatformSettings extends Document {
  platformName: string;
  platformTagline: string;
  logoUrl: string;
  currency: Currency;
  defaultLanguage: "ar" | "en";
  defaultTheme: "light" | "dark" | "system";
  supportEmail: string;
  supportPhone: string;
  maintenanceMode: boolean;
  updatedAt: Date;
}

const settingsSchema = new Schema<IPlatformSettings>(
  {
    platformName: { type: String, default: "منصة CloudSoft" },
    platformTagline: {
      type: String,
      default: "النظام المتكامل للإدارة التعليمية والتجارية",
    },
    logoUrl: { type: String, default: "" },
    currency: { type: String, enum: CURRENCIES, default: "USD" },
    defaultLanguage: { type: String, enum: ["ar", "en"], default: "ar" },
    defaultTheme: { type: String, enum: ["light", "dark", "system"], default: "light" },
    supportEmail: { type: String, default: "support@cloudsoft.dev" },
    supportPhone: { type: String, default: "+966501234567" },
    maintenanceMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

applyBasePlugins(settingsSchema);

export const SettingsModel =
  (mongoose.models.PlatformSettings as Model<IPlatformSettings>) ||
  mongoose.model<IPlatformSettings>("PlatformSettings", settingsSchema);
