import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { database } from "@/lib/mongodb.server";
import { getJob, serializeJob } from "@/lib/jobs.server";
import { jobInputSchema } from "@/lib/operations";

export const runtime = "nodejs";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const { id } = await params;
  const job = await getJob(id);
  return job
    ? NextResponse.json(serializeJob(job))
    : NextResponse.json({ error: "İş bulunamadı." }, { status: 404 });
}
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const { id } = await params;
  if (!ObjectId.isValid(id))
    return NextResponse.json({ error: "Geçersiz kayıt." }, { status: 400 });
  const parsed = jobInputSchema
    .partial()
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Geçersiz bilgiler." }, { status: 400 });
  const db = await database();
  await db
    .collection("jobs")
    .updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...parsed.data, updatedAt: new Date() } },
    );
  const job = await getJob(id);
  return job
    ? NextResponse.json(serializeJob(job))
    : NextResponse.json({ error: "İş bulunamadı." }, { status: 404 });
}
