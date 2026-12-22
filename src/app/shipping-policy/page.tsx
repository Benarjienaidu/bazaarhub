import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `Shipping & Delivery Policy | ${SITE_CONFIG.name}`,
};

export default function ShippingPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Shipping &amp; Delivery Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Last updated: December 2026 · {SITE_CONFIG.businessLegalName}
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              1. Order Processing
            </h2>
            <p>
              Orders placed before 2:00 PM IST on business days are processed
              and dispatched within 24–48 hours. Orders placed on Sundays or
              public holidays are dispatched on the next business day.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              2. Shipping Charges
            </h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>FREE Delivery</strong> on all orders of ₹
                {SITE_CONFIG.freeShippingThreshold} or above.
              </li>
              <li>
                Flat ₹{SITE_CONFIG.flatShippingFee} shipping fee on orders below
                ₹{SITE_CONFIG.freeShippingThreshold}.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              3. Delivery Timelines
            </h2>
            <p>
              Standard pan-India delivery takes{" "}
              <strong>{SITE_CONFIG.estimatedDeliveryDays}</strong> after
              dispatch. Remote or non-metro pincodes may take up to 7 business
              days. Once shipped, tracking details appear in your{" "}
              <strong>My Orders</strong> page.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              4. Damaged or Missing Packages
            </h2>
            <p>
              If an order arrives visibly damaged or incomplete, please contact{" "}
              <a
                href={`mailto:${SITE_CONFIG.supportEmail}`}
                className="font-semibold text-blue-600 hover:underline"
              >
                {SITE_CONFIG.supportEmail}
              </a>{" "}
              within 48 hours of delivery with photos of the package so we can
              resolve it quickly.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
