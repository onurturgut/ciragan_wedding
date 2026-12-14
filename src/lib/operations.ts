import { z } from "zod";

export const jobStatuses = [
  "Taslak",
  "Sözleşme Bekleniyor",
  "Kapora Bekleniyor",
  "Onaylandı",
  "Hazırlanıyor",
  "Organizasyon Günü",
  "Tamamlandı",
  "İptal",
] as const;
export const paymentKinds = [
  "Kapora",
  "Ara Ödeme",
  "Kalan Ödeme",
  "İade",
] as const;
export const paymentMethods = [
  "Nakit",
  "Havale/EFT",
  "Kredi Kartı",
  "Diğer",
] as const;

export const serviceSchema = z.object({
  name: z.string().min(1).max(120),
  quantity: z.number().positive().default(1),
  unitPrice: z.number().nonnegative(),
  included: z.boolean().default(true),
});
export const jobInputSchema = z.object({
  customerName: z.string().min(2).max(120),
  phone: z.string().min(7).max(30),
  email: z.string().email().or(z.literal("")).default(""),
  address: z.string().max(500).default(""),
  eventType: z.string().min(2).max(80),
  eventDate: z.string().date(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  guests: z.number().int().positive().max(5000),
  coupleNames: z.string().max(160).default(""),
  region: z.string().max(100).default(""),
  notes: z.string().max(3000).default(""),
  status: z.enum(jobStatuses).default("Taslak"),
  menuName: z.string().max(120).default(""),
  services: z.array(serviceSchema).max(100).default([]),
  totalAmount: z.number().nonnegative(),
  overagePerPerson: z.number().nonnegative().default(0),
});
export const paymentInputSchema = z.object({
  kind: z.enum(paymentKinds),
  amount: z.number().positive(),
  paidAt: z.string().datetime(),
  method: z.enum(paymentMethods),
  note: z.string().max(500).default(""),
  documentKey: z.string().max(500).default(""),
  documentName: z.string().max(180).default(""),
});

export type JobInput = z.infer<typeof jobInputSchema>;
export type PaymentInput = z.infer<typeof paymentInputSchema>;
export type JobRecord = JobInput & {
  id: string;
  jobNumber: string;
  payments: (PaymentInput & { id: string; createdAt: string })[];
  paidAmount: number;
  balance: number;
  createdAt: string;
  updatedAt: string;
};

export type OrganizationFormProfile = {
  participantLabel: string;
  participantPlaceholder: string;
  participantHelp: string;
  contractLabel: string;
};

export function getOrganizationFormProfile(
  eventType: string,
): OrganizationFormProfile {
  const type = eventType.toLocaleLowerCase("tr-TR");

  if (type.includes("sünnet"))
    return {
      participantLabel: "Sünnet Çocuğunun Adı *",
      participantPlaceholder: "Çocuğun adı ve soyadı",
      participantHelp: "Müşteri alanına veli veya rezervasyon sahibini girin.",
      contractLabel: "Sünnet Çocuğu",
    };
  if (type.includes("kurumsal"))
    return {
      participantLabel: "Firma / Etkinlik Adı *",
      participantPlaceholder: "Firma veya etkinlik adı",
      participantHelp: "Müşteri alanına yetkili kişinin adını girin.",
      contractLabel: "Firma / Etkinlik",
    };
  if (type.includes("kına"))
    return {
      participantLabel: "Gelin Adı *",
      participantPlaceholder: "Gelinin adı ve soyadı",
      participantHelp: "Organizasyonun adına düzenleneceği kişiyi girin.",
      contractLabel: "Gelin",
    };
  if (type.includes("nişan"))
    return {
      participantLabel: "Nişan Çiftinin Adları *",
      participantPlaceholder: "Çiftin adları",
      participantHelp: "Sözleşmede görünecek isimleri birlikte girin.",
      contractLabel: "Nişan Çifti",
    };
  if (type.includes("söz"))
    return {
      participantLabel: "Çift / Organizasyon Sahibi *",
      participantPlaceholder: "Çiftin veya organizasyon sahibinin adı",
      participantHelp:
        "Etkinliğin adına düzenleneceği kişi veya kişileri girin.",
      contractLabel: "Katılımcılar",
    };
  if (type.includes("düğün"))
    return {
      participantLabel: "Gelin ve Damat Adları *",
      participantPlaceholder: "Gelin ve damadın adları",
      participantHelp: "Sözleşmede görünecek iki ismi birlikte girin.",
      contractLabel: "Gelin ve Damat",
    };
  return {
    participantLabel: "Organizasyon Sahibi / Katılımcılar *",
    participantPlaceholder: "Kişi, grup veya etkinlik adı",
    participantHelp: "Sözleşmede organizasyonla birlikte görünecek adı girin.",
    contractLabel: "Organizasyon Sahibi",
  };
}

export const defaultServices = [
  "Salon Kirası",
  "Orkestra Ekibi",
  "Davul Klarnet Ekibi",
  "Kamera Çekimi",
  "Meşrubat",
  "Kuru Pasta",
  "Gelin Damat Pastası",
  "Sünnet Pastası",
  "Garsoniye",
  "Gelin Yolu",
  "Volkan Gösterisi",
  "Konfeti Gösterisi",
  "Kuru Buz Gösterisi",
  "Salon Fotoğraf Çekimi",
  "Cips Tabağı",
  "Çerez Tabağı",
  "Meyve Tabağı",
  "Kavurmalı Pilav, Ayran, Salata",
  "Ekstra Mezeler",
];

export function paymentTotal(
  payments: Array<{ kind: string; amount: number }>,
) {
  const total = payments.reduce(
    (sum, payment) =>
      sum + (payment.kind === "İade" ? -payment.amount : payment.amount),
    0,
  );
  return Math.round((total + Number.EPSILON) * 100) / 100;
}
