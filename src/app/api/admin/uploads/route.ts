import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { r2Client } from "@/lib/r2.server";
import { serverEnv } from "@/lib/env.server";

export const runtime = "nodejs";
const schema = z.object({
  fileName: z.string().min(1).max(180),
  contentType: z.enum(["application/pdf", "image/jpeg", "image/png"]),
  size: z
    .number()
    .int()
    .positive()
    .max(15 * 1024 * 1024),
});
export async function POST(request: Request) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Belge türü veya boyutu geçersiz." },
      { status: 400 },
    );
  const extension =
    parsed.data.fileName
      .split(".")
      .pop()
      ?.replace(/[^a-z0-9]/gi, "")
      .toLowerCase() || "bin";
  const key = `private/documents/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;
  const uploadUrl = await getSignedUrl(
    r2Client(),
    new PutObjectCommand({
      Bucket: serverEnv().R2_PRIVATE_BUCKET,
      Key: key,
      ContentType: parsed.data.contentType,
      ContentLength: parsed.data.size,
    }),
    { expiresIn: 300 },
  );
  return NextResponse.json({ uploadUrl, key });
}
