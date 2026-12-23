import { NextResponse } from "next/server";
import { z } from "zod";
import { getDemoProductsMutable } from "@/lib/store";
import { createAdminClient, getAuthenticatedUser } from "@/lib/supabase/server";

const SafeUrlSchema = z
  .string()
  .refine(
    (u) => u.startsWith("/") || u.startsWith("https://") || u.startsWith("http://"),
    "Invalid image URL"
  );

const PatchProductSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  brand: z.string().max(120).optional(),
  category_id: z.string().min(1).optional(),
  short_description: z.string().max(500).optional(),
  description: z.string().max(5000).optional(),
  price: z.number().nonnegative().max(10_000_000).optional(),
  mrp: z.number().nonnegative().max(10_000_000).optional(),
  gst_rate: z.number().min(0).max(28).optional(),
  stock: z.number().int().min(0).max(1_000_000).optional(),
  images: z.array(SafeUrlSchema).max(12).optional(),
  highlights: z.array(z.string().max(200)).max(20).optional(),
  specs: z.record(z.string().max(80), z.string().max(200)).optional(),
  is_featured: z.boolean().optional(),
  is_deal: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { isAdmin, configured } = await getAuthenticatedUser();
  if (configured && !isAdmin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const parsed = PatchProductSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product update payload." },
      { status: 400 }
    );
  }

  const allowed = parsed.data;
  const admin = createAdminClient();
  if (admin) {
    const { data, error } = await admin
      .from("products")
      .update(allowed)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: "Unable to update product." }, { status: 400 });
    }
    return NextResponse.json({ product: data });
  }

  const list = getDemoProductsMutable();
  const idx = list.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  list[idx] = { ...list[idx], ...allowed };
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
      return NextResponse.json({ error: "Unable to delete product." }, { status: 400 });
    }
    return NextResponse.json({ deleted: true });
  }

  const list = getDemoProductsMutable();
  const idx = list.findIndex((p) => p.id === id);
  if (idx !== -1) list.splice(idx, 1);
  return NextResponse.json({ deleted: true });
}
