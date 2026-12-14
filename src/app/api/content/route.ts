import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { database } from "@/lib/mongodb.server";

export const runtime = "nodejs";

const contentType = z.enum(["organization", "post", "gallery"]);
const content = z.object({
  type: contentType,
  title: z.string().trim().min(1).max(160),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  description: z.string().max(5000).default(""),
  image: z.string().url(),
  category: z.string().trim().min(1).max(80),
  published: z.boolean().default(false),
  content: z.string().max(50000).default(""),
  services: z.array(z.string().max(300)).default([]),
  date: z.string().max(80).default(""),
  alt: z.string().max(1000).optional(),
  video: z.boolean().optional(),
  order: z.number().int().nonnegative().default(0),
});

function serialize(document: Record<string, unknown>) {
  return { ...document, id: String(document._id), _id: undefined };
}

export async function GET(request: Request) {
  const admin = new URL(request.url).searchParams.get("scope") === "admin";
  if (admin && !(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const items = await (
    await database()
  )
    .collection("content")
    .find(admin ? {} : { published: true })
    .sort({ type: 1, order: 1, createdAt: -1 })
    .limit(500)
    .toArray();
  return NextResponse.json(items.map((item) => serialize(item)));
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
  if (parsed.data.type !== "gallery" && !parsed.data.slug)
    return NextResponse.json({ error: "Slug gereklidir." }, { status: 400 });
  const collection = (await database()).collection("content");
  if (
    parsed.data.slug &&
    (await collection.findOne({
      type: parsed.data.type,
      slug: parsed.data.slug,
    }))
  )
    return NextResponse.json(
      { error: "Bu slug zaten kullanılıyor." },
      { status: 409 },
    );
  const now = new Date();
  const result = await collection.insertOne({
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  });
  const saved = await collection.findOne({ _id: result.insertedId });
  return NextResponse.json(serialize(saved!), { status: 201 });
}

export async function PUT(request: Request) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const payload = await request.json().catch(() => null);
  const id = typeof payload?.id === "string" ? payload.id : "";
  if (!ObjectId.isValid(id))
    return NextResponse.json({ error: "Geçersiz içerik." }, { status: 400 });
  const parsed = content.safeParse(payload);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Geçersiz içerik.", details: parsed.error.flatten() },
      { status: 400 },
    );
  const collection = (await database()).collection("content");
  if (
    parsed.data.slug &&
    (await collection.findOne({
      _id: { $ne: new ObjectId(id) },
      type: parsed.data.type,
      slug: parsed.data.slug,
    }))
  )
    return NextResponse.json(
      { error: "Bu slug zaten kullanılıyor." },
      { status: 409 },
    );
  const result = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...parsed.data, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!result)
    return NextResponse.json({ error: "İçerik bulunamadı." }, { status: 404 });
  return NextResponse.json(serialize(result));
}

export async function DELETE(request: Request) {
  if (!(await requireAdminApi()))
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!ObjectId.isValid(id))
    return NextResponse.json({ error: "Geçersiz içerik." }, { status: 400 });
  const result = await (
    await database()
  )
    .collection("content")
    .deleteOne({ _id: new ObjectId(id) });
  if (!result.deletedCount)
    return NextResponse.json({ error: "İçerik bulunamadı." }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
