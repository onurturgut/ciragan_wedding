import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";
import { z } from "zod";
import { r2Client } from "@/lib/r2.server";
import { serverEnv } from "@/lib/env.server";
import { requireAdminApi } from "@/lib/admin-auth.server";

export const runtime = "nodejs";
const input = z.object({
  fileName: z.string().min(1).max(180),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
  size: z
    .number()
    .int()
    .positive()
    .max(10 * 1024 * 1024),
});

export async function POST(request: Request) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Geçersiz görsel bilgisi." },
      { status: 400 },
    );
  const env = serverEnv();
  const extension =
    parsed.data.fileName
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "jpg";
  const key = `uploads/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;
  const command = new PutObjectCommand({
    Bucket: env.R2_PUBLIC_BUCKET,
    Key: key,
    ContentType: parsed.data.contentType,
    ContentLength: parsed.data.size,
  });
  const uploadUrl = await getSignedUrl(r2Client(), command, { expiresIn: 300 });
  return NextResponse.json({
    uploadUrl,
    key,
    publicUrl: `${env.R2_PUBLIC_BASE_URL.replace(/\/$/, "")}/${key}`,
  });
}
