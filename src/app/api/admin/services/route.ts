import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { database } from "@/lib/mongodb.server";
import { catalogServiceInput, defaultCatalog } from "@/lib/service-catalog";

export const runtime = "nodejs";
const serialize = (row: Record<string, unknown>) => ({
  ...row,
  id: String(row._id),
  _id: undefined,
  createdAt:
    row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt,
  updatedAt:
    row.updatedAt instanceof Date ? row.updatedAt.toISOString() : row.updatedAt,
});

export async function GET() {
  try {
    if (!(await requireAdminApi()))
      return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
    const collection = (await database()).collection("service_catalog");
    if ((await collection.countDocuments()) === 0)
      await collection.insertMany(defaultCatalog);
    const rows = await collection.find().sort({ order: 1, name: 1 }).toArray();
    return NextResponse.json(rows.map(serialize));
  } catch (error) {
    console.error("Hizmet kataloğu okuma hatası", error);
    return NextResponse.json(
      { error: "Hizmet kataloğu yüklenemedi." },
      { status: 500 },
    );
  }
}
export async function POST(request: Request) {
  try {
    if (!(await requireAdminApi()))
      return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
    const parsed = catalogServiceInput.safeParse(
      await request.json().catch(() => null),
    );
    if (!parsed.success)
      return NextResponse.json(
        { error: "Hizmet bilgileri geçersiz." },
        { status: 400 },
      );
    const collection = (await database()).collection("service_catalog");
    if (
      await collection.findOne({
        name: {
          $regex: `^${parsed.data.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          $options: "i",
        },
      })
    )
      return NextResponse.json(
        { error: "Bu hizmet zaten mevcut." },
        { status: 409 },
      );
    const order = (await collection.countDocuments()) + 1;
    const now = new Date();
    const result = await collection.insertOne({
      ...parsed.data,
      order,
      createdAt: now,
      updatedAt: now,
    });
    return NextResponse.json(
      serialize((await collection.findOne({ _id: result.insertedId }))!),
      { status: 201 },
    );
  } catch (error) {
    console.error("Hizmet ekleme hatası", error);
    return NextResponse.json({ error: "Hizmet eklenemedi." }, { status: 500 });
  }
}
