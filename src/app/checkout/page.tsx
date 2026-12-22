"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Banknote,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { calculateShipping, formatINR } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function CheckoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, subtotal, clearCart, saveLocalOrder, hydrated, showToast } =
    useCart();

  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");
  const [couponCode, setCouponCode] = useState(searchParams.get("coupon") ?? "");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [simModal, setSimModal] = useState<{
    orderId: string;
    orderNumber: string;
    razorpayOrderId: string;
    amount: number;
  } | null>(null);

  const [address, setAddress] = useState({
    full_name: "",
    phone: "",
    email: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    const code = searchParams.get("coupon");
    if (!code || subtotal <= 0) return;
    fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.valid) {
          setCouponDiscount(data.discount);
          setCouponMessage(`Applied ${data.coupon.code} (-${formatINR(data.discount)})`);
        }
      })
      .catch(() => {});
  }, [searchParams, subtotal]);

  const applyCoupon = async () => {
    setCouponMessage(null);
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, subtotal }),
    });
    const data = await res.json();
    if (res.ok && data.valid) {
      setCouponDiscount(data.discount);
      setCouponMessage(`Applied ${data.coupon.code} (-${formatINR(data.discount)})`);
    } else {
      setCouponDiscount(0);
      setCouponMessage(data.error || "Invalid coupon code");
    }
  };

  const shipping = calculateShipping(subtotal);
  const total = Math.max(0, subtotal - couponDiscount + shipping);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/payments/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId ?? null,
            quantity: i.quantity,
          })),
          address,
          couponCode: couponDiscount > 0 ? couponCode : undefined,
          paymentMethod,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not start checkout. Please check your details.");
        setSubmitting(false);
        return;
      }

      if (data.mode === "cod") {
        saveLocalOrder(data.order);
        clearCart();
        showToast("Order placed with Cash on Delivery!");
        router.push(`/order-success/${encodeURIComponent(data.order.order_number)}`);
        return;
      }

      if (data.mode === "demo") {
        setSimModal({
          orderId: data.order.id,
          orderNumber: data.order.order_number,
          razorpayOrderId: data.razorpayOrderId,
          amount: data.order.total_amount,
        });
        setSubmitting(false);
        return;
      }

      // Live Razorpay Checkout popup
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Failed to load Razorpay SDK. Please try again.");
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise,
        currency: data.currency,
        name: "BazaarHub",
        description: `Order ${data.order.order_number}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: address.full_name,
          email: address.email,
          contact: address.phone,
        },
        theme: { color: "#2563eb" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: data.order.id,
              ...response,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.verified) {
            saveLocalOrder({ ...data.order, ...verifyData.order });
            clearCart();
            router.push(
              `/order-success/${encodeURIComponent(data.order.order_number)}`
            );
          } else {
            setError(verifyData.error || "Payment verification failed.");
          }
        },
      });
      rzp.open();
    } catch {
      setError("Network error while creating your order.");
    } finally {
      setSubmitting(false);
    }
  };

  const completeSimulatedPayment = async () => {
    if (!simModal) return;
    setSubmitting(true);
    try {
      const fakePayId = `pay_demo_${Date.now()}`;
      const res = await fetch("/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: simModal.orderId,
          razorpay_order_id: simModal.razorpayOrderId,
          razorpay_payment_id: fakePayId,
          razorpay_signature: "demo_simulated_sig",
          demoSimulation: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.verified) {
        saveLocalOrder(data.order);
        clearCart();
        setSimModal(null);
        showToast("Demo Razorpay payment successful!");
        router.push(`/order-success/${encodeURIComponent(simModal.orderNumber)}`);
      } else {
        setError(data.error || "Verification failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-slate-500">
        Loading checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Nothing to check out yet
        </h1>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight text-slate-900">
        Secure Checkout
      </h1>

      <form onSubmit={handleCheckout} className="grid gap-6 lg:grid-cols-12">
        {/* Address + Payment */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-extrabold text-slate-900">
              1. Delivery Address
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Full Name *
                </label>
                <input
                  required
                  value={address.full_name}
                  onChange={(e) =>
                    setAddress({ ...address, full_name: e.target.value })
                  }
                  placeholder="Rohan Mehta"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Mobile Number *
                </label>
                <input
                  required
                  value={address.phone}
                  onChange={(e) =>
                    setAddress({ ...address, phone: e.target.value })
                  }
                  placeholder="9876543210"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Email Address (for order confirmation &amp; invoice) *
                </label>
                <input
                  required
                  type="email"
                  value={address.email}
                  onChange={(e) =>
                    setAddress({ ...address, email: e.target.value })
                  }
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  House / Flat / Street Address *
                </label>
                <input
                  required
                  value={address.line1}
                  onChange={(e) =>
                    setAddress({ ...address, line1: e.target.value })
                  }
                  placeholder="42 Indiranagar 100ft Road"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Landmark (optional)
                </label>
                <input
                  value={address.line2}
                  onChange={(e) =>
                    setAddress({ ...address, line2: e.target.value })
                  }
                  placeholder="Near Metro Station"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  City *
                </label>
                <input
                  required
                  value={address.city}
                  onChange={(e) =>
                    setAddress({ ...address, city: e.target.value })
                  }
                  placeholder="Bengaluru"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    State *
                  </label>
                  <input
                    required
                    value={address.state}
                    onChange={(e) =>
                      setAddress({ ...address, state: e.target.value })
                    }
                    placeholder="Karnataka"
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Pincode *
                  </label>
                  <input
                    required
                    maxLength={6}
                    pattern="\d{6}"
                    value={address.pincode}
                    onChange={(e) =>
                      setAddress({ ...address, pincode: e.target.value })
                    }
                    placeholder="560038"
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-extrabold text-slate-900">
              2. Payment Method
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("razorpay")}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  paymentMethod === "razorpay"
                    ? "border-blue-600 bg-blue-50/70"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                <div>
                  <span className="block text-sm font-bold text-slate-900">
                    Razorpay Online Payment
                  </span>
                  <span className="text-xs text-slate-500">
                    UPI (GPay / PhonePe / Paytm), Cards, NetBanking &amp; Wallets
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  paymentMethod === "cod"
                    ? "border-blue-600 bg-blue-50/70"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <span className="block text-sm font-bold text-slate-900">
                    Cash on Delivery (COD)
                  </span>
                  <span className="text-xs text-slate-500">
                    Pay cash or UPI when your order arrives at your doorstep
                  </span>
                </div>
              </button>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-4 rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-extrabold text-slate-900">
              Order Summary
            </h2>

            <div className="max-h-56 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex items-center gap-3 text-xs">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-12 w-12 shrink-0 rounded-lg bg-slate-50 object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">
                      {item.title}
                    </p>
                    <p className="text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold text-slate-900">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-3">
              <div className="flex gap-2">
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Promo code"
                  className="h-9 flex-1 rounded-lg border border-slate-300 px-3 text-xs font-semibold uppercase outline-none"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white"
                >
                  <Tag className="h-3 w-3" />
                  Apply
                </button>
              </div>
              {couponMessage ? (
                <p className="mt-1.5 text-xs font-medium text-emerald-700">
                  {couponMessage}
                </p>
              ) : null}
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {couponDiscount > 0 ? (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount</span>
                  <span>- {formatINR(couponDiscount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            {error ? (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              {paymentMethod === "razorpay"
                ? `Pay ${formatINR(total)} with Razorpay`
                : `Place COD Order (${formatINR(total)})`}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Prices verified server-side · 256-bit SSL secured
            </p>
          </div>
        </aside>
      </form>

      {/* Demo Razorpay Test Simulation Modal */}
      {simModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Razorpay Test Simulation
                </p>
                <h3 className="text-lg font-extrabold text-slate-900">
                  BazaarHub Checkout
                </h3>
              </div>
              <span className="rounded-lg bg-blue-50 px-3 py-1 text-base font-extrabold text-blue-700">
                {formatINR(simModal.amount)}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Your Razorpay keys aren&apos;t added to <code>.env.local</code> yet, so
              this simulates the Razorpay payment popup and runs your{" "}
              <code>/api/payments/razorpay/verify</code> endpoint end-to-end.
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 font-mono text-xs text-slate-600">
              Order: {simModal.orderNumber}
              <br />
              RZP Order ID: {simModal.razorpayOrderId}
            </div>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setSimModal(null)}
                className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={completeSimulatedPayment}
                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                {submitting ? "Verifying..." : "Simulate Successful Pay"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-slate-500">
          Loading checkout...
        </div>
      }
    >
      <CheckoutInner />
    </Suspense>
  );
}
