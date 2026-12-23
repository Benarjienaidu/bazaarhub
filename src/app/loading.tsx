import { Store } from "lucide-react";

export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-7xl flex-col items-center justify-center px-4 py-16">
      <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
        <Store className="h-7 w-7" />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-600">
        Loading BazaarHub...
      </p>
      <div className="mt-6 grid w-full max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3">
            <div className="h-32 animate-pulse rounded-xl bg-slate-200" />
            <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
