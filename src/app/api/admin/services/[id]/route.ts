import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth.server";
import { database } from "@/lib/mongodb.server";
import { catalogServiceInput } from "@/lib/service-catalog";

export const runtime = "nodejs";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!(await requireAdminApi()))
      return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
    const { id } = await params;
    if (!ObjectId.isValid(id))
      return NextResponse.json({ error: "Geçersiz hizmet." }, { status: 400 });
    const parsed = catalogServiceInput
      .partial()
      .safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      return NextResponse.json(
        { error: "Hizmet bilgileri geçersiz." },
        { status: 400 },
      );
    const collection = (await database()).collection("service_catalog");
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...parsed.data, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
    if (!result)
      return NextResponse.json(
        { error: "Hizmet bulunamadı." },
        { status: 404 },
      );
    return NextResponse.json({
      ...result,
      id: String(result._id),
      _id: undefined,
    });
  } catch (error) {
    console.error("Hizmet güncelleme hatası", error);
    return NextResponse.json(
      { error: "Hizmet güncellenemedi." },
      { status: 500 },
    );
  }
}
