import { z } from "zod";
import { CURRENCIES } from "../constants/index";

export const platformSettingsSchema = z.object({
  platformName: z.string().trim().min(2).max(100),
  platformTagline: z.string().trim().max(200).optional().default(""),
  logoUrl: z.string().optional().default(""),
  currency: z.enum(CURRENCIES).default("USD"),
  defaultLanguage: z.enum(["ar", "en"]).default("ar"),
  defaultTheme: z.enum(["light", "dark", "system"]).default("light"),
  supportEmail: z.string().trim().email("البريد الإلكتروني غير صالح"),
  supportPhone: z.string().trim().max(30).optional().default(""),
  maintenanceMode: z.boolean().default(false),
});

export type UpdatePlatformSettingsInput = z.infer<typeof platformSettingsSchema>;

export interface PlatformSettingsDTO extends UpdatePlatformSettingsInput {
  id: string;
  updatedAt: string;
}
