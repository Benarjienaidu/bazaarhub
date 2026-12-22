"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Heart, LogOut, Package, User } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { ProductCard } from "@/components/ProductCard";
import { createClient } from "@/lib/supabase/client";
import type { Order, Product } from "@/lib/types";
import { formatINR, getStatusBadgeColor } from "@/lib/utils";

function AccountInner() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "wishlist" ? "wishlist" : "orders";
  const [tab, setTab] = useState<"orders" | "wishlist">(initialTab);
  const { recentOrders, wishlist, hydrated } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [serverOrders, setServerOrders] = useState<Order[]>([]);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        setUserEmail(data.user?.email ?? null);
      });
    }

    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .catch(() => {});

    fetch("/api/orders?scope=mine")
      .then((r) => r.json())
      .then((d) => setServerOrders(d.orders ?? []))
      .catch(() => {});
  }, []);

  const combinedOrders = [...recentOrders, ...serverOrders].filter(
    (order, index, arr) =>
      arr.findIndex((x) => x.order_number === order.order_number) === index
  );

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleSignOut = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
      setUserEmail(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <User className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              {userEmail ? userEmail : "My Account"}
            </h1>
            <p className="text-xs text-slate-500">
              {userEmail
                ? "Signed in with Supabase Auth"
                : "Browsing as guest — sign in to sync orders across devices"}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {userEmail ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          ) : (
            <Link
              href="/auth"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
            >
              Sign In / Register
            </Link>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === "orders"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Package className="h-4 w-4" />
          Orders ({combinedOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("wishlist")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === "wishlist"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Heart className="h-4 w-4" />
          Wishlist ({hydrated ? wishlist.length : 0})
        </button>
      </div>

      {tab === "orders" ? (
        <div className="space-y-4">
          {combinedOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-slate-700">No orders yet.</p>
              <Link
                href="/products"
                className="mt-3 inline-block text-sm font-bold text-blue-600 hover:underline"
              >
                Start shopping →
              </Link>
            </div>
          ) : (
            combinedOrders.map((order) => (
              <div
                key={order.order_number}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-slate-900">
                      {order.order_number}
                    </p>
                    <p className="text-xs text-slate-500">
                      Placed on{" "}
                      {new Date(order.created_at).toLocaleDateString("en-IN")} ·{" "}
                      {order.payment_method.toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${getStatusBadgeColor(
                        order.payment_status
                      )}`}
                    >
                      {order.payment_status}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${getStatusBadgeColor(
                        order.order_status
                      )}`}
                    >
                      {order.order_status}
                    </span>
                    <span className="text-base font-extrabold text-slate-900">
                      {formatINR(order.total_amount)}
                    </span>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  {(order.items ?? []).map((item, i) => (
                    <div key={i} className="flex items-center gap-3 text-xs">
                      <img
                        src={item.image_url || "/products/smartphone.svg"}
                        alt={item.title}
                        className="h-10 w-10 rounded-lg bg-slate-50 object-contain p-1"
                      />
                      <span className="flex-1 font-medium text-slate-800">
                        {item.title} × {item.quantity}
                      </span>
                      <span className="font-bold text-slate-900">
                        {formatINR(item.line_total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      ) : wishlistedProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Your wishlist is empty.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tap the heart icon on any product to save it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {wishlistedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-slate-500">
          Loading account...
        </div>
      }
    >
      <AccountInner />
    </Suspense>
  );
}
