import Link from "next/link";
import {
  ArrowRight,
  Flame,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
} from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  const deals = allProducts.filter((p) => p.is_deal).slice(0, 4);
  const featured = allProducts.filter((p) => p.is_featured).slice(0, 8);
  const electronics = allProducts
    .filter((p) => p.category_slug === "electronics")
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6 sm:px-6 sm:py-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 p-8 text-white shadow-xl sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Grand Marketplace Launch · Extra 10% off with WELCOME10
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Everything you love,
              <span className="block text-amber-300">all in one store.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
              Shop smartphones, fashion, cookware, appliances, skincare, fitness
              gear, books, and fresh groceries — with secure Razorpay UPI/Card
              payments and fast pan-India delivery.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-amber-300"
              >
                Explore All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/products?deals=1"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Flame className="h-4 w-4 text-amber-300" />
                Today&apos;s Deals
              </Link>
            </div>
          </div>

          {/* Hero visual collage */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            {deals.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className="group rounded-2xl bg-white/10 p-3 backdrop-blur transition hover:bg-white/20"
              >
                <div className="aspect-square overflow-hidden rounded-xl bg-white p-2">
                  <img
                    src={p.images[0] || "/products/smartphone.svg"}
                    alt={p.title}
                    className="h-full w-full object-contain transition group-hover:scale-105"
                  />
                </div>
                <p className="mt-2 truncate text-xs font-semibold text-white">
                  {p.brand}
                </p>
                <p className="text-[11px] font-bold text-amber-300">
                  ₹{p.price.toLocaleString("en-IN")}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-500">
              Flexible catalog built to list any type of product
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div
                className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm transition group-hover:scale-105"
                style={{ backgroundColor: cat.accent_color || "#2563eb" }}
              >
                <CategoryIcon name={cat.icon} className="h-6 w-6" />
              </div>
              <span className="text-xs font-semibold text-slate-800 group-hover:text-blue-700">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trust Strip */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          {
            icon: Truck,
            title: "Free Express Delivery",
            desc: "On all orders above ₹499",
            color: "text-blue-600 bg-blue-50",
          },
          {
            icon: ShieldCheck,
            title: "100% Secure Payments",
            desc: "UPI, Cards & NetBanking via Razorpay",
            color: "text-emerald-600 bg-emerald-50",
          },
          {
            icon: RotateCcw,
            title: "7-Day Easy Returns",
            desc: "Hassle-free refunds & size exchange",
            color: "text-amber-600 bg-amber-50",
          },
          {
            icon: Tag,
            title: "Exciting Coupon Offers",
            desc: "Use WELCOME10 or FESTIVE500",
            color: "text-rose-600 bg-rose-50",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Today's Deals */}
      {deals.length > 0 ? (
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                  Today&apos;s Top Deals
                </h2>
                <p className="text-xs text-slate-500">
                  Limited-time price drops across top categories
                </p>
              </div>
            </div>
            <Link
              href="/products?deals=1"
              className="text-sm font-semibold text-rose-600 hover:underline"
            >
              See all deals →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {deals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Coupon Banner */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-amber-200 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="inline-block rounded-full bg-amber-400/30 px-3 py-0.5 text-xs font-bold text-amber-900">
            Active Coupons
          </span>
          <h3 className="mt-2 text-xl font-extrabold text-slate-900">
            Save more at checkout with instant promo codes
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Try <strong className="font-mono text-slate-900">WELCOME10</strong> (10% off),{" "}
            <strong className="font-mono text-slate-900">SUPER200</strong> (₹200 off), or{" "}
            <strong className="font-mono text-slate-900">FESTIVE500</strong> (₹500 off orders ₹2,999+).
          </p>
        </div>
        <Link
          href="/products"
          className="shrink-0 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Start Shopping
        </Link>
      </section>

      {/* Featured Products */}
      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Featured Bestsellers
            </h2>
            <p className="text-sm text-slate-500">
              Hand-picked popular products across every aisle
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            Browse catalog →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Electronics Spotlight */}
      {electronics.length > 0 ? (
        <section>
          <div className="mb-5 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Best of Electronics
              </h2>
              <p className="text-sm text-slate-500">
                Phones, laptops, headphones &amp; wearables
              </p>
            </div>
            <Link
              href="/products?category=electronics"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              View electronics →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {electronics.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
