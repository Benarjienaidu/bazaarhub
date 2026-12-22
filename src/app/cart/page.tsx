"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/CartProvider";
import {
  calculateShipping,
  FLAT_SHIPPING_FEE,
  formatINR,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/utils";

export default function CartPage() {
  const { items, subtotal, mrpTotal, updateQty, removeItem, hydrated } = useCart();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const shipping = calculateShipping(subtotal);
  const couponDiscount = appliedCoupon?.discount ?? 0;
  const total = Math.max(0, subtotal - couponDiscount + shipping);
  const mrpSavings = Math.max(0, mrpTotal - subtotal);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    setCheckingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setAppliedCoupon(null);
        setCouponError(data.error || "Invalid coupon code.");
      } else {
        setAppliedCoupon({ code: data.coupon.code, discount: data.discount });
      }
    } catch {
      setCouponError("Unable to validate coupon right now.");
    } finally {
      setCheckingCoupon(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500">
        Loading your cart...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Looks like you haven&apos;t added anything yet. Explore deals across
          electronics, fashion, home, groceries &amp; more.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Start Shopping
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight text-slate-900">
        Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)} items)
      </h1>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-800">
            <Truck className="h-4 w-4 shrink-0" />
            {remainingForFreeShipping > 0 ? (
              <span>
                Add {formatINR(remainingForFreeShipping)} more to unlock{" "}
                <strong>FREE Delivery</strong> (otherwise {formatINR(FLAT_SHIPPING_FEE)})
              </span>
            ) : (
              <span>Yay! Your order qualifies for <strong>FREE Express Delivery</strong>.</span>
            )}
          </div>

          {items.map((item) => (
            <div
              key={item.key}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link
                href={`/products/${item.slug}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-50 p-2"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-contain"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-600">
                  {item.brand}
                </p>
                <Link
                  href={`/products/${item.slug}`}
                  className="line-clamp-2 text-sm font-bold text-slate-900 hover:text-blue-700"
                >
                  {item.title}
                </Link>
                {item.variantLabel ? (
                  <p className="mt-0.5 text-xs text-slate-500">
                    Variant: {item.variantLabel}
                  </p>
                ) : null}
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-base font-extrabold text-slate-900">
                    {formatINR(item.price)}
                  </span>
                  {item.mrp > item.price ? (
                    <span className="text-xs text-slate-400 line-through">
                      {formatINR(item.mrp)}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="inline-flex items-center rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => updateQty(item.key, item.quantity - 1)}
                    className="p-2 text-slate-600 hover:text-slate-900"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.key, item.quantity + 1)}
                    className="p-2 text-slate-600 hover:text-slate-900"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.key)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-5 rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-extrabold text-slate-900">
              Order Summary
            </h2>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Tag className="h-3.5 w-3.5 text-blue-600" />
                Have a coupon code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="WELCOME10"
                  className="h-10 flex-1 rounded-lg border border-slate-300 px-3 text-xs font-semibold uppercase outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={checkingCoupon}
                  className="rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  {checkingCoupon ? "..." : "Apply"}
                </button>
              </div>
              {couponError ? (
                <p className="text-xs text-rose-600">{couponError}</p>
              ) : null}
              {appliedCoupon ? (
                <p className="text-xs font-semibold text-emerald-700">
                  {appliedCoupon.code} applied! Saved {formatINR(appliedCoupon.discount)}
                </p>
              ) : null}
            </form>

            <div className="space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Total MRP</span>
                <span>{formatINR(mrpTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Discount on MRP</span>
                <span>- {formatINR(mrpSavings)}</span>
              </div>
              {couponDiscount > 0 ? (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>- {formatINR(couponDiscount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charges</span>
                <span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
                <span>Total Payable</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <Link
              href={
                appliedCoupon
                  ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}`
                  : "/checkout"
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
