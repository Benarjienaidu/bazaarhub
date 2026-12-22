"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Package, Truck } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatINR } from "@/lib/utils";

export default function OrderSuccessPage() {
  const params = useParams<{ id: string }>();
  const { recentOrders } = useCart();
  const orderNumber = decodeURIComponent(params.id || "");
  const order = recentOrders.find((o) => o.order_number === orderNumber);

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Order Confirmed!
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Thank you for shopping with BazaarHub. Your order reference is{" "}
          <span className="font-mono font-bold text-slate-900">{orderNumber}</span>.
        </p>

        {order ? (
          <div className="mt-6 space-y-4 rounded-2xl bg-slate-50 p-5 text-left text-sm">
            <div className="flex flex-wrap justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs text-slate-500">Payment</p>
                <p className="font-bold uppercase text-slate-900">
                  {order.payment_method} · {order.payment_status}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Total Paid / Payable</p>
                <p className="text-lg font-extrabold text-slate-900">
                  {formatINR(order.total_amount)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-xs text-slate-700">
                  <span>
                    {item.title} × {item.quantity}
                  </span>
                  <span className="font-semibold">{formatINR(item.line_total)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-white p-3 text-xs text-slate-600">
              <Truck className="h-4 w-4 text-blue-600" />
              Delivering to {order.shipping_address.city}, {order.shipping_address.state} -{" "}
              {order.shipping_address.pincode}
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/account"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Package className="h-4 w-4" />
            View My Orders
          </Link>
          <Link
            href="/products"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
