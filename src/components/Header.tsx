"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  User,
  X,
} from "lucide-react";
import type { Category } from "@/lib/types";
import { useCart } from "./CartProvider";
import { CategoryIcon } from "./CategoryIcon";

export function Header({
  categories,
  demoMode,
}: {
  categories: Category[];
  demoMode: boolean;
}) {
  const router = useRouter();
  const { totalCount, wishlist, hydrated } = useCart();
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (selectedCat) params.set("category", selectedCat);
    router.push(`/products${params.toString() ? `?${params.toString()}` : ""}`);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      {demoMode ? (
        <div className="bg-indigo-600 px-4 py-1.5 text-center text-xs font-medium text-white">
          Demo Mode active — browse, cart, Razorpay simulation &amp; Admin work right away.
          Add keys in <code className="rounded bg-white/20 px-1">.env.local</code> to connect live Supabase &amp; Razorpay.
        </div>
      ) : null}

      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Store className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-slate-900">
              Bazaar<span className="text-blue-600">Hub</span>
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-wider text-slate-500 sm:block">
              Shop Everything
            </span>
          </div>
        </Link>

        {/* Search bar (desktop) */}
        <form
          onSubmit={handleSearch}
          className="hidden min-w-0 flex-1 items-center overflow-hidden rounded-xl border border-slate-300 bg-slate-50 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 md:flex"
        >
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            aria-label="Search category"
            className="hidden h-11 shrink-0 whitespace-nowrap border-r border-slate-200 bg-transparent px-3 text-xs font-medium text-slate-600 outline-none lg:block"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for phones, shoes, cookware, books, groceries..."
            className="h-11 min-w-0 flex-1 bg-transparent px-4 text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 lg:px-5"
          >
            <Search className="h-4 w-4" />
            <span className="hidden lg:inline">Search</span>
          </button>
        </form>

        {/* Right actions */}
        <nav className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link
            href="/admin"
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 lg:inline-flex"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin
          </Link>

          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <User className="h-5 w-5" />
            <span className="hidden sm:inline">Account</span>
          </Link>

          <Link
            href="/account?tab=wishlist"
            className="relative inline-flex items-center justify-center rounded-lg p-2 text-slate-700 transition hover:bg-slate-100"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {hydrated && wishlist.length > 0 ? (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            ) : null}
          </Link>

          <Link
            href="/cart"
            className="relative inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 text-[11px] font-bold text-slate-950">
              {hydrated ? totalCount : 0}
            </span>
          </Link>
        </nav>
      </div>

      {/* Search bar (mobile) */}
      <form onSubmit={handleSearch} className="px-4 pb-3 md:hidden">
        <div className="flex items-center overflow-hidden rounded-xl border border-slate-300 bg-slate-50">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, brands & categories..."
            className="h-10 flex-1 bg-transparent px-3 text-sm outline-none"
          />
          <button
            type="submit"
            className="flex h-10 items-center justify-center bg-blue-600 px-4 text-white"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Category navigation strip */}
      <div className="hidden border-t border-slate-100 bg-slate-50/80 md:block">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-6 py-1.5">
          <Link
            href="/products"
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-blue-600"
          >
            All Products
          </Link>
          <Link
            href="/products?deals=1"
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            Today&apos;s Deals
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-white hover:text-blue-600"
            >
              <CategoryIcon name={cat.icon} className="h-3.5 w-3.5" />
              <span>{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen ? (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Categories
          </p>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
              >
                <CategoryIcon name={cat.icon} className="h-4 w-4 text-blue-600" />
                {cat.name}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 rounded-lg bg-slate-900 py-2 text-center text-xs font-semibold text-white"
            >
              Admin Dashboard
            </Link>
            <Link
              href="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 rounded-lg border border-slate-300 py-2 text-center text-xs font-semibold text-slate-700"
            >
              Sign In
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
