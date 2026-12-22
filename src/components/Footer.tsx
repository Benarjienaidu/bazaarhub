import Link from "next/link";
import { ShieldCheck, Store } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Store className="h-4 w-4" />
            </div>
            <span className="text-lg font-extrabold text-white">
              {SITE_CONFIG.name}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-400">
            {SITE_CONFIG.description}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            Secured by Razorpay &amp; Supabase
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">
            Shop Categories
          </h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/products?category=electronics" className="hover:text-white">Electronics</Link></li>
            <li><Link href="/products?category=fashion" className="hover:text-white">Fashion</Link></li>
            <li><Link href="/products?category=home-kitchen" className="hover:text-white">Home &amp; Kitchen</Link></li>
            <li><Link href="/products?category=appliances" className="hover:text-white">Appliances</Link></li>
            <li><Link href="/products?category=groceries" className="hover:text-white">Groceries</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">
            Customer Care &amp; Policies
          </h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/account" className="hover:text-white">My Orders &amp; Account</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-white">Shipping Policy</Link></li>
            <li><Link href="/refund-policy" className="hover:text-white">Return &amp; Refund Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">
            Payments &amp; Support
          </h3>
          <p className="text-sm text-slate-400">
            Pay seamlessly with UPI, Credit/Debit Cards, Net Banking, Wallets via
            Razorpay, or Cash on Delivery.
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {SITE_CONFIG.supportEmail} · {SITE_CONFIG.supportPhone}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold">
            {["UPI", "VISA", "Mastercard", "RuPay", "NetBanking", "COD"].map((m) => (
              <span
                key={m}
                className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-slate-200"
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {SITE_CONFIG.businessLegalName}. All rights reserved.
      </div>
    </footer>
  );
}
