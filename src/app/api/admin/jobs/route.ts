import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { database } from "@/lib/mongodb.server";
import { jobInputSchema } from "@/lib/operations";
import { serializeJob } from "@/lib/jobs.server";

export const runtime = "nodejs";
export async function GET() {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const rows = await (
    await database()
  )
    .collection("jobs")
    .find()
    .sort({ eventDate: 1, createdAt: -1 })
    .limit(500)
    .toArray();
  return NextResponse.json(rows.map((row) => serializeJob(row)));
}
export async function POST(request: Request) {
  try {
    if (!(await requireAdminApi()))
      return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
    const parsed = jobInputSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!parsed.success)
      return NextResponse.json(
        { error: "İş bilgileri geçersiz.", details: parsed.error.flatten() },
        { status: 400 },
      );
    const db = await database();
    const today = new Date();
    const conflict = await db.collection("jobs").findOne({
      eventDate: parsed.data.eventDate,
      status: { $nin: ["İptal"] },
      startTime: { $lt: parsed.data.endTime },
      endTime: { $gt: parsed.data.startTime },
    });
    if (conflict)
      return NextResponse.json(
        { error: "Aynı tarih ve saat aralığında başka bir iş bulunuyor." },
        { status: 409 },
      );
    const sequence = await db
      .collection("counters")
      .findOneAndUpdate(
        { _id: "jobs" as never },
        { $inc: { value: 1 } },
        { upsert: true, returnDocument: "after" },
      );
    const jobNumber = `IS-${today.getFullYear()}-${String(sequence?.value || 1).padStart(4, "0")}`;
    const result = await db.collection("jobs").insertOne({
      ...parsed.data,
      jobNumber,
      payments: [],
      createdAt: today,
      updatedAt: today,
    });
    const created = await db
      .collection("jobs")
      .findOne({ _id: result.insertedId });
    if (!created)
      return NextResponse.json(
        { error: "İş kaydı oluşturuldu ancak tekrar okunamadı." },
        { status: 500 },
      );
    return NextResponse.json(serializeJob(created), { status: 201 });
  } catch (error) {
    console.error("İş oluşturma hatası", error);
    return NextResponse.json(
      {
        error:
          "İş kaydedilemedi. Veritabanı bağlantısını ve sunucu ayarlarını kontrol edin.",
      },
      { status: 500 },
    );
  }
}
