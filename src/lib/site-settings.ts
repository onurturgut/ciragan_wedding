import { z } from "zod";

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(1).max(120),
  logo: z.string().trim().min(1).max(40),
  phone: z.string().trim().max(40),
  whatsapp: z.string().trim().max(40),
  email: z
    .string()
    .trim()
    .email("Geçerli bir e-posta adresi yazın.")
    .or(z.literal("")),
  address: z.string().trim().max(500),
  hours: z.string().trim().max(200),
  instagram: z
    .string()
    .trim()
    .url("Geçerli bir Instagram bağlantısı yazın.")
    .or(z.literal("")),
  facebook: z
    .string()
    .trim()
    .url("Geçerli bir Facebook bağlantısı yazın.")
    .or(z.literal("")),
  seoTitle: z.string().trim().min(1).max(160),
  seoDescription: z.string().trim().min(1).max(320),
  footer: z.string().trim().min(1).max(500),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
