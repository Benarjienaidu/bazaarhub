import Link from "next/link";
import { SlidersHorizontal, Star } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getProducts, type ProductQuery } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const deals = sp.deals === "1";
  const sort = (
    typeof sp.sort === "string" ? sp.sort : "relevance"
  ) as ProductQuery["sort"];
  const minPrice = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;
  const minRating = sp.minRating ? Number(sp.minRating) : undefined;

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({
      search: q,
      category,
      deals,
      sort,
      minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      minRating: Number.isFinite(minRating) ? minRating : undefined,
    }),
  ]);

  const activeCategory = categories.find((c) => c.slug === category);

  const buildUrl = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      q,
      category,
      deals: deals ? "1" : undefined,
      sort: sort !== "relevance" ? sort : undefined,
      minPrice: sp.minPrice ? String(sp.minPrice) : undefined,
      maxPrice: sp.maxPrice ? String(sp.maxPrice) : undefined,
      minRating: sp.minRating ? String(sp.minRating) : undefined,
      ...overrides,
    };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-blue-600">
              Home
            </Link>{" "}
            / {activeCategory?.name ?? (deals ? "Today's Deals" : "All Products")}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            {q
              ? `Search results for "${q}"`
              : activeCategory?.name ?? (deals ? "Today's Deals" : "All Products")}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Showing {products.length} {products.length === 1 ? "product" : "products"}
          </p>
        </div>

        {/* Sort pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Sort by:</span>
          {[
            { label: "Relevance", value: "relevance" },
            { label: "Price: Low → High", value: "price_asc" },
            { label: "Price: High → Low", value: "price_desc" },
            { label: "Top Rated", value: "rating" },
          ].map((opt) => (
            <Link
              key={opt.value}
              href={buildUrl({
                sort: opt.value === "relevance" ? undefined : opt.value,
              })}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                (sort ?? "relevance") === opt.value
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-blue-300"
              }`}
            >
              {opt.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Filters Sidebar */}
        <aside className="space-y-6 lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </h2>
              <Link
                href="/products"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Clear all
              </Link>
            </div>

            {/* Categories */}
            <div className="mb-5">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Category
              </h3>
              <ul className="space-y-1">
                <li>
                  <Link
                    href={buildUrl({ category: undefined })}
                    className={`block rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                      !category
                        ? "bg-blue-50 font-semibold text-blue-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    All Categories
                  </Link>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={buildUrl({ category: cat.slug })}
                      className={`block rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                        category === cat.slug
                          ? "bg-blue-50 font-semibold text-blue-700"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price Ranges */}
            <div className="mb-5 border-t border-slate-100 pt-4">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Price Range
              </h3>
              <div className="space-y-1">
                {[
                  { label: "Any Price", min: undefined, max: undefined },
                  { label: "Under ₹1,000", min: undefined, max: "1000" },
                  { label: "₹1,000 – ₹5,000", min: "1000", max: "5000" },
                  { label: "₹5,000 – ₹25,000", min: "5000", max: "25000" },
                  { label: "Above ₹25,000", min: "25000", max: undefined },
                ].map((range) => {
                  const active =
                    (sp.minPrice ?? undefined) === range.min &&
                    (sp.maxPrice ?? undefined) === range.max;
                  return (
                    <Link
                      key={range.label}
                      href={buildUrl({ minPrice: range.min, maxPrice: range.max })}
                      className={`block rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                        active
                          ? "bg-blue-50 font-semibold text-blue-700"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {range.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Rating */}
            <div className="border-t border-slate-100 pt-4">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Customer Rating
              </h3>
              <div className="space-y-1">
                {[4.5, 4, 3].map((r) => (
                  <Link
                    key={r}
                    href={buildUrl({ minRating: String(r) })}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                      minRating === r
                        ? "bg-blue-50 font-semibold text-blue-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {r}
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <span>&amp; above</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <section className="lg:col-span-9">
          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <h2 className="text-lg font-bold text-slate-900">
                No products matched your filters
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing a filter or searching for a different keyword.
              </p>
              <Link
                href="/products"
                className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                View all products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
