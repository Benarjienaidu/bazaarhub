"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingCart, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatINR, getDiscountPercent } from "@/lib/utils";
import { useCart } from "./CartProvider";

export function ProductCard({ product }: { product: Product }) {
  const { addItem, toggleWishlist, isWishlisted, hydrated } = useCart();
  const discount = getDiscountPercent(product.price, product.mrp);
  const saved = hydrated ? isWishlisted(product.id) : false;
  const imgSrc = product.images[0] || "/products/smartphone.svg";

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultVariant = product.variants?.[0];
    addItem({
      productId: product.id,
      variantId: defaultVariant?.id ?? null,
      variantLabel: defaultVariant?.label ?? null,
      slug: product.slug,
      title: product.title,
      brand: product.brand,
      image: defaultVariant?.image_url || imgSrc,
      price: defaultVariant?.price ?? product.price,
      mrp: defaultVariant?.mrp ?? product.mrp,
      stock: defaultVariant?.stock ?? product.stock,
    });
  };

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-slate-50 p-4">
        <img
          src={imgSrc}
          alt={product.title}
          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
        />

        {discount > 0 ? (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
            {discount}% OFF
          </span>
        ) : null}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border bg-white/90 shadow-sm transition ${
            saved
              ? "border-rose-200 text-rose-500"
              : "border-slate-200 text-slate-400 hover:text-rose-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
        </button>

        {product.stock === 0 ? (
          <div className="absolute inset-x-0 bottom-0 bg-slate-900/75 py-1.5 text-center text-xs font-semibold text-white">
            Out of Stock
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-blue-600">
            {product.brand || product.category_name || "Featured"}
          </span>
          {product.rating > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
              {product.rating.toFixed(1)}
              <Star className="h-2.5 w-2.5 fill-current" />
            </span>
          ) : null}
        </div>

        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 group-hover:text-blue-700">
          {product.title}
        </h3>

        <p className="mt-1 line-clamp-1 text-xs text-slate-500">
          {product.short_description}
        </p>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-slate-900">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price ? (
              <span className="text-xs text-slate-400 line-through">
                {formatINR(product.mrp)}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            disabled={product.stock === 0}
            onClick={handleAdd}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </Link>
  );
}
