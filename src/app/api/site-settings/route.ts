import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { database } from "@/lib/mongodb.server";
import { siteSettingsSchema } from "@/lib/site-settings";
import { defaultSettings } from "@/data/mock";

export const runtime = "nodejs";

export async function GET() {
  const stored = await (
    await database()
  )
    .collection("site_settings")
    .findOne({ key: "main" });
  const parsed = siteSettingsSchema.safeParse({
    ...defaultSettings,
    ...(stored?.value || {}),
  });
  return NextResponse.json(parsed.success ? parsed.data : defaultSettings);
}

export async function PUT(request: Request) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const parsed = siteSettingsSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Site ayarları geçersiz.", details: parsed.error.flatten() },
      { status: 400 },
    );
  await (
    await database()
  )
    .collection("site_settings")
    .updateOne(
      { key: "main" },
      {
        $set: { value: parsed.data, updatedAt: new Date() },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true },
    );
  return NextResponse.json(parsed.data);
}
