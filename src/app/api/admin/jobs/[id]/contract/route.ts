import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { renderContract } from "@/lib/contract-pdf";
import { getJob, serializeJob } from "@/lib/jobs.server";
import { database } from "@/lib/mongodb.server";
import { r2Client } from "@/lib/r2.server";
import { serverEnv } from "@/lib/env.server";

export const runtime = "nodejs";
export async function POST(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const { id } = await params;
  const source = await getJob(id);
  if (!source)
    return NextResponse.json({ error: "İş bulunamadı." }, { status: 404 });
  const job = serializeJob(source);
  const db = await database();
  const version =
    (await db.collection("contracts").countDocuments({ jobId: id })) + 1;
  const buffer = await renderContract(job, version);
  const key = `contracts/${id}/${job.jobNumber}-v${version}.pdf`;
  let archived = false;
  try {
    await r2Client().send(
      new PutObjectCommand({
        Bucket: serverEnv().R2_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: "application/pdf",
      }),
    );
    await db.collection("contracts").insertOne({
      jobId: id,
      jobNumber: job.jobNumber,
      version,
      key,
      snapshot: job,
      createdAt: new Date(),
    });
    archived = true;
  } catch (error) {
    console.error(
      "Sözleşme oluşturuldu ancak R2 arşivine yüklenemedi.",
      error,
    );
  }
  return new NextResponse(new Uint8Array(buffer), {
    status: 201,
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${job.jobNumber}-sozlesme-v${version}.pdf"`,
      "cache-control": "no-store",
      "x-contract-archived": archived ? "true" : "false",
    },
  });
}
