import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { r2Client } from "@/lib/r2.server";
import { serverEnv } from "@/lib/env.server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const key = new URL(request.url).searchParams.get("key") || "";
  if (!key.startsWith("private/documents/"))
    return NextResponse.json({ error: "Geçersiz belge." }, { status: 400 });
  const url = await getSignedUrl(
    r2Client(),
    new GetObjectCommand({ Bucket: serverEnv().R2_PRIVATE_BUCKET, Key: key }),
    { expiresIn: 60 },
  );
  return NextResponse.json({ url });
}
