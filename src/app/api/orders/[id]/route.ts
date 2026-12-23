import { NextResponse } from "next/server";
import { z } from "zod";
import { getDemoOrdersMutable } from "@/lib/store";
import { createAdminClient, getAuthenticatedUser } from "@/lib/supabase/server";

const PatchSchema = z.object({
  order_status: z
    .enum(["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"])
    .optional(),
  payment_status: z
    .enum(["pending", "paid", "failed", "refunded"])
    .optional(),
  tracking_number: z.string().max(100).nullable().optional(),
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

  const parsed = PatchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const admin = createAdminClient();
  if (admin) {
    const { data, error } = await admin
      .from("orders")
      .update(parsed.data)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Update order error:", error);
      return NextResponse.json({ error: "Failed to update order." }, { status: 400 });
    }
    return NextResponse.json({ order: data });
  }

  const orders = getDemoOrdersMutable();
  const match = orders.find((o) => o.id === id);
  if (!match) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  Object.assign(match, parsed.data);
  return NextResponse.json({ order: match });
}
