import { NextResponse } from "next/server";
import { getDemoOrdersMutable } from "@/lib/store";
import { createAdminClient, getAuthenticatedUser } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") ?? "mine";

  const { user, isAdmin, configured } = await getAuthenticatedUser();
  const admin = createAdminClient();

  if (configured && admin) {
    if (scope === "all") {
      if (!isAdmin) {
        return NextResponse.json({ error: "Admin access required." }, { status: 403 });
      }
      const { data } = await admin
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });
      return NextResponse.json({
        orders: (data ?? []).map((o: Record<string, unknown>) => ({
          ...o,
          items: o.order_items ?? [],
        })),
      });
    }

    if (!user) {
      return NextResponse.json({ orders: [] });
    }
    const { data } = await admin
      .from("orders")
      .select("*, order_items(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    return NextResponse.json({
      orders: (data ?? []).map((o: Record<string, unknown>) => ({
        ...o,
        items: o.order_items ?? [],
      })),
    });
  }

  return NextResponse.json({ orders: getDemoOrdersMutable() });
}
