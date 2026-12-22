import { NextResponse } from "next/server";
import { getDemoProductsMutable } from "@/lib/store";
import { createAdminClient, getAuthenticatedUser } from "@/lib/supabase/server";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { isAdmin, configured } = await getAuthenticatedUser();
  if (configured && !isAdmin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = await request.json();
  const allowed: Record<string, unknown> = {};
  for (const key of [
    "title",
    "brand",
    "category_id",
    "short_description",
    "description",
    "price",
    "mrp",
    "gst_rate",
    "stock",
    "images",
    "highlights",
    "specs",
    "is_featured",
    "is_deal",
    "is_active",
  ]) {
    if (key in body) allowed[key] = body[key];
  }

  const admin = createAdminClient();
  if (admin) {
    const { data, error } = await admin
      .from("products")
      .update(allowed)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ product: data });
  }

  const list = getDemoProductsMutable();
  const idx = list.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  list[idx] = { ...list[idx], ...(allowed as Partial<(typeof list)[number]>) };
  return NextResponse.json({ product: list[idx] });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { isAdmin, configured } = await getAuthenticatedUser();
  if (configured && !isAdmin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const admin = createAdminClient();
  if (admin) {
    const { error } = await admin.from("products").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ deleted: true });
  }

  const list = getDemoProductsMutable();
  const idx = list.findIndex((p) => p.id === id);
  if (idx !== -1) list.splice(idx, 1);
  return NextResponse.json({ deleted: true });
}
