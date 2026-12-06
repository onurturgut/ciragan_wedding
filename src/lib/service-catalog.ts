import { z } from "zod";

export const catalogServiceInput = z.object({
  name: z.string().min(2).max(120),
  unitPrice: z.number().nonnegative().default(0),
  menu1: z.boolean().default(false),
  menu2: z.boolean().default(false),
  active: z.boolean().default(true),
});
export type CatalogService = z.infer<typeof catalogServiceInput> & {
  id: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
};

const menu1 = [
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
];
const menu2 = [
  "Salon Kirası",
  "Orkestra Ekibi",
  "Davul Klarnet Ekibi",
  "Kamera Çekimi",
  "Meşrubat",
  "Gelin Damat Pastası",
  "Sünnet Pastası",
  "Garsoniye",
  "Gelin Yolu",
  "Volkan Gösterisi",
  "Konfeti Gösterisi",
  "Kuru Buz Gösterisi",
  "Kavurmalı Pilav, Ayran, Salata",
  "Salon Fotoğraf Çekimi",
  "Cips Tabağı",
  "Çerez Tabağı",
  "Meyve Tabağı",
  "Ekstra Mezeler",
];
const names = [...new Set([...menu1, ...menu2])];
export const defaultCatalog = names.map((name, index) => ({
  name,
  unitPrice: 0,
  menu1: menu1.includes(name),
  menu2: menu2.includes(name),
  active: true,
  order: index + 1,
  createdAt: new Date(0),
  updatedAt: new Date(0),
}));
