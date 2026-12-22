"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Heart,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import type { Product, Review } from "@/lib/types";
import { formatINR, getDiscountPercent } from "@/lib/utils";
import { useCart } from "./CartProvider";

export function ProductDetailClient({
  product,
  reviews,
}: {
  product: Product;
  reviews: Review[];
}) {
  const router = useRouter();
  const { addItem, toggleWishlist, isWishlisted, hydrated } = useCart();

  const [selectedImage, setSelectedImage] = useState(
    product.images[0] || "/products/smartphone.svg"
  );
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants?.[0] ?? null
  );
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);

  const activePrice = selectedVariant?.price ?? product.price;
  const activeMrp = selectedVariant?.mrp ?? product.mrp;
  const activeStock = selectedVariant?.stock ?? product.stock;
  const discount = getDiscountPercent(activePrice, activeMrp);
  const saved = hydrated ? isWishlisted(product.id) : false;

  const handleAddToCart = (buyNow = false) => {
    addItem(
      {
        productId: product.id,
        variantId: selectedVariant?.id ?? null,
        variantLabel: selectedVariant?.label ?? null,
        slug: product.slug,
        title: product.title,
        brand: product.brand,
        image: selectedVariant?.image_url || selectedImage,
        price: activePrice,
        mrp: activeMrp,
        stock: activeStock,
      },
      qty
    );
    if (buyNow) router.push("/checkout");
  };

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPincodeStatus("Enter a valid 6-digit Indian pincode.");
      return;
    }
    setPincodeStatus(
      `Delivery available to ${pincode.trim()} — Estimated arrival in 2–4 business days.`
    );
  };

  const specEntries = Object.entries(product.specs || {});

  return (
    <div className="space-y-10">
      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 lg:grid-cols-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-5">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 p-6">
            <img
              src={selectedImage}
              alt={product.title}
              className="h-full w-full object-contain"
            />
            {discount > 0 ? (
              <span className="absolute left-4 top-4 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white">
                {discount}% OFF
              </span>
            ) : null}
          </div>

          {product.images.length > 1 ? (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {product.images.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-slate-50 p-1 ${
                    selectedImage === img
                      ? "border-blue-600"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <img
                    src={img}
                    alt={product.title}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={activeStock === 0}
              onClick={() => handleAddToCart(false)}
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-blue-600 bg-white px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </button>
            <button
              type="button"
              disabled={activeStock === 0}
              onClick={() => handleAddToCart(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Zap className="h-4 w-4" />
              Buy Now
            </button>
          </div>
        </div>

        {/* Right: Product Info */}
        <div className="space-y-5 lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                {product.brand} {product.category_name ? `· ${product.category_name}` : ""}
              </span>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {product.title}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                saved
                  ? "border-rose-200 bg-rose-50 text-rose-500"
                  : "border-slate-200 text-slate-500 hover:border-rose-200 hover:text-rose-500"
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart className={`h-5 w-5 ${saved ? "fill-current" : ""}`} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">
              {product.rating.toFixed(1)}
              <Star className="h-3 w-3 fill-current" />
            </span>
            <span className="text-xs font-medium text-slate-500">
              {product.review_count.toLocaleString("en-IN")} ratings &amp; reviews
            </span>
            <span className="text-xs font-semibold text-emerald-700">
              {activeStock > 0 ? `In Stock (${activeStock} left)` : "Out of Stock"}
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate-900">
                {formatINR(activePrice)}
              </span>
              {activeMrp > activePrice ? (
                <>
                  <span className="text-base text-slate-400 line-through">
                    {formatINR(activeMrp)}
                  </span>
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                    You save {formatINR(activeMrp - activePrice)} ({discount}%)
                  </span>
                </>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Inclusive of all taxes (GST {product.gst_rate}%). Free delivery above ₹499.
            </p>
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 0 ? (
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Select Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const active = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariant(v);
                        setQty(1);
                      }}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                        active
                          ? "border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-100"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {v.label} · {formatINR(v.price)}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Quantity */}
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Quantity
            </span>
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setQty((n) => Math.max(1, n - 1))}
                className="p-2 text-slate-600 hover:text-slate-900"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((n) => Math.min(activeStock || 10, n + 1))}
                className="p-2 text-slate-600 hover:text-slate-900"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Delivery check */}
          <form
            onSubmit={checkPincode}
            className="rounded-2xl border border-slate-200 p-4"
          >
            <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <MapPin className="h-4 w-4 text-blue-600" />
              Check Delivery Availability
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode (e.g. 560038)"
                className="h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Check
              </button>
            </div>
            {pincodeStatus ? (
              <p className="mt-2 text-xs font-medium text-emerald-700">
                {pincodeStatus}
              </p>
            ) : null}
          </form>

          {/* Guarantees */}
          <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-slate-600">
            <div className="rounded-xl bg-slate-50 p-3">
              <Truck className="mx-auto mb-1 h-4 w-4 text-blue-600" />
              Fast Delivery
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <RotateCcw className="mx-auto mb-1 h-4 w-4 text-amber-600" />
              7-Day Return
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <ShieldCheck className="mx-auto mb-1 h-4 w-4 text-emerald-600" />
              Razorpay Safe
            </div>
          </div>

          {/* Highlights */}
          {product.highlights.length > 0 ? (
            <div className="border-t border-slate-100 pt-4">
              <h2 className="mb-2 text-sm font-bold text-slate-900">Highlights</h2>
              <ul className="space-y-1.5">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      {/* Description + Dynamic Specs Table */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <h2 className="text-lg font-extrabold text-slate-900">
            Product Description
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <h2 className="mb-3 text-lg font-extrabold text-slate-900">
            Specifications
          </h2>
          {specEntries.length === 0 ? (
            <p className="text-sm text-slate-500">No specifications listed yet.</p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  {specEntries.map(([key, val]) => (
                    <tr key={key}>
                      <th className="w-2/5 bg-slate-50 px-4 py-2.5 text-left font-semibold text-slate-600">
                        {key}
                      </th>
                      <td className="px-4 py-2.5 text-slate-800">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-extrabold text-slate-900">
          Customer Reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            No reviews yet. Be the first to review this product after delivery!
          </p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                    {rev.rating}
                    <Star className="h-3 w-3 fill-current" />
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(rev.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900">
                  {rev.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
                <p className="mt-2 text-xs font-medium text-slate-500">
                  {rev.author_name}{" "}
                  {rev.verified_purchase ? (
                    <span className="text-emerald-700">· Verified Buyer</span>
                  ) : null}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
