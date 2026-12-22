import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import {
  getCategories,
  getDemoCouponsMutable,
  getDemoOrdersMutable,
  getProducts,
} from "@/lib/store";
import { createAdminClient, getAuthenticatedUser } from "@/lib/supabase/server";
import type { Coupon, Order } from "@/lib/types";
import { isSupabaseConfigured } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const configured = isSupabaseConfigured();
  const { user, isAdmin } = await getAuthenticatedUser();

  if (configured && !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Admin Access Required
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {user
            ? `Signed in as ${user.email}, which does not have the admin role yet. Set app_metadata.role = "admin" in Supabase SQL Editor (instructions in supabase/schema.sql).`
            : "Please sign in with an admin account to manage products, inventory, and orders."}
        </p>
        <Link
          href="/auth"
          className="mt-5 inline-block rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  const [products, categories] = await Promise.all([
    getProducts({ includeInactive: true }),
    getCategories(),
  ]);

  let orders: Order[] = getDemoOrdersMutable();
  let coupons: Coupon[] = getDemoCouponsMutable();

  const admin = createAdminClient();
  if (admin) {
    const [ordersRes, couponsRes] = await Promise.all([
      admin
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false }),
      admin.from("coupons").select("*").order("created_at", { ascending: false }),
    ]);

    if (ordersRes.data) {
      orders = ordersRes.data.map((o: Record<string, unknown>) => ({
        ...(o as unknown as Order),
        total_amount: Number(o.total_amount),
        subtotal: Number(o.subtotal),
        items: Array.isArray(o.order_items)
          ? (o.order_items as Order["items"])
          : [],
      }));
    }
    if (couponsRes.data) {
      coupons = couponsRes.data.map((c: Record<string, unknown>) => ({
        ...(c as unknown as Coupon),
        discount_value: Number(c.discount_value),
        min_order_amount: Number(c.min_order_amount),
      }));
    }
  }

  return (
    <AdminDashboardClient
      initialProducts={products}
      initialCategories={categories}
      initialOrders={orders}
      initialCoupons={coupons}
      demoMode={!configured}
    />
  );
}
