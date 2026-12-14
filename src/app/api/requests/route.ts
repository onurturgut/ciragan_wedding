import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { database } from "@/lib/mongodb.server";
import {
  contactSchema,
  organizationSchema,
  preferencesSchema,
} from "@/lib/form-validation";
import { requestStatuses } from "@/data/mock";

export const runtime = "nodejs";
const offerSchema = organizationSchema
  .merge(preferencesSchema)
  .merge(contactSchema)
  .extend({ source: z.literal("offer-form") });
const contactRequestSchema = organizationSchema
  .merge(contactSchema)
  .extend({ source: z.literal("contact-form") });
const requestSchema = z.discriminatedUnion("source", [
  offerSchema,
  contactRequestSchema,
]);
const statusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(requestStatuses),
});

function serialize(row: Record<string, unknown>) {
  return {
    id: String(row._id),
    reference: String(row._id).slice(-8).toUpperCase(),
    name: String(row.name || ""),
    phone: String(row.phone || ""),
    email: String(row.email || ""),
    type: String(row.type || ""),
    date: String(row.date || ""),
    alternative: String(row.alternative || ""),
    guests: Number(row.guests || 0),
    status: row.status,
    note: String(row.note || ""),
    source: row.source,
    concept: String(row.concept || ""),
    decoration: String(row.decoration || ""),
    music: String(row.music || ""),
    extras: Array.isArray(row.extras) ? row.extras : [],
    consentAt: row.consentAt
      ? new Date(row.consentAt as string | Date).toISOString()
      : "",
    createdAt: new Date(row.createdAt as string | Date).toISOString(),
  };
}

export async function GET() {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const rows = await (
    await database()
  )
    .collection("requests")
    .find()
    .sort({ createdAt: -1 })
    .limit(1000)
    .toArray();
  return NextResponse.json(rows.map((row) => serialize(row)));
}

export async function POST(request: Request) {
  try {
    const parsed = requestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!parsed.success)
      return NextResponse.json(
        { error: "Form bilgileri geçersiz.", details: parsed.error.flatten() },
        { status: 400 },
      );
    const form = Object.fromEntries(
      Object.entries(parsed.data).filter(([key]) => key !== "consent"),
    );
    const now = new Date();
    const result = await (await database()).collection("requests").insertOne({
      ...form,
      status: "Yeni",
      consentAt: now,
      createdAt: now,
      updatedAt: now,
    });
    return NextResponse.json(
      {
        id: result.insertedId.toString(),
        reference: result.insertedId.toString().slice(-8).toUpperCase(),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Talep oluşturulamadı", error);
    return NextResponse.json(
      { error: "Talebiniz kaydedilemedi. Lütfen tekrar deneyin." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const parsed = statusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !ObjectId.isValid(parsed.data.id))
    return NextResponse.json(
      { error: "Talep bilgisi geçersiz." },
      { status: 400 },
    );
  const result = await (
    await database()
  )
    .collection("requests")
    .findOneAndUpdate(
      { _id: new ObjectId(parsed.data.id) },
      { $set: { status: parsed.data.status, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
  if (!result)
    return NextResponse.json({ error: "Talep bulunamadı." }, { status: 404 });
  return NextResponse.json(serialize(result));
}
