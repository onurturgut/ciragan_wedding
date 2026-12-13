import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/lib/mongodb.server";
import { requireAdminApi } from "@/lib/admin-auth.server";

export const runtime = "nodejs";
const content = z.object({
  type: z.enum(["organization", "post", "gallery"]),
  title: z.string().min(1).max(160),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  description: z.string().max(1000).default(""),
  image: z.string().url().optional(),
  published: z.boolean().default(false),
});

export async function GET() {
  const items = await (
    await database()
  )
    .collection("content")
    .find({ published: true })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const parsed = content.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Geçersiz içerik.", details: parsed.error.flatten() },
      { status: 400 },
    );
  const result = await (
    await database()
  )
    .collection("content")
    .insertOne({
      ...parsed.data,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  return NextResponse.json({ id: result.insertedId }, { status: 201 });
}
