import Link from "next/link";
import { Home, Search, Store } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-100 text-blue-600 shadow-sm">
        <Store className="h-8 w-8" />
      </div>
      <p className="text-xs font-extrabold uppercase tracking-widest text-blue-600">
        404 · Page not found
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        The product, category, or link you opened doesn&apos;t exist or may have moved.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Search className="h-4 w-4" />
          Browse Products
        </Link>
      </div>
    </div>
  );
}
