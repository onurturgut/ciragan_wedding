import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { database } from "@/lib/mongodb.server";
import { getJob, serializeJob } from "@/lib/jobs.server";
import { paymentInputSchema } from "@/lib/operations";

export const runtime = "nodejs";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const { id } = await params;
  if (!ObjectId.isValid(id))
    return NextResponse.json({ error: "Geçersiz kayıt." }, { status: 400 });
  const parsed = paymentInputSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Ödeme bilgileri geçersiz.", details: parsed.error.flatten() },
      { status: 400 },
    );
  const source = await getJob(id);
  if (!source)
    return NextResponse.json({ error: "İş bulunamadı." }, { status: 404 });
  const current = serializeJob(source);
  const amount = Math.round((parsed.data.amount + Number.EPSILON) * 100) / 100;
  if (parsed.data.kind !== "İade" && amount > current.balance)
    return NextResponse.json(
      { error: "Tahsilat tutarı kalan bakiyeyi aşamaz." },
      { status: 409 },
    );
  if (parsed.data.kind === "İade" && amount > current.paidAmount)
    return NextResponse.json(
      { error: "İade tutarı tahsil edilen toplamı aşamaz." },
      { status: 409 },
    );
  const payment = {
    ...parsed.data,
    amount,
    id: crypto.randomUUID(),
    createdAt: new Date(),
  };
  const db = await database();
  const result = await db.collection("jobs").updateOne(
    { _id: new ObjectId(id) },
    {
      $push: { payments: payment as never },
      $set: { updatedAt: new Date() },
    },
  );
  if (!result.matchedCount)
    return NextResponse.json({ error: "İş bulunamadı." }, { status: 404 });
  return NextResponse.json(serializeJob((await getJob(id))!), { status: 201 });
}
