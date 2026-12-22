import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `Cancellation & Refund Policy | ${SITE_CONFIG.name}`,
};

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Cancellation, Return &amp; Refund Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Last updated: December 2026 · {SITE_CONFIG.businessLegalName}
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              1. Order Cancellation
            </h2>
            <p>
              You can request cancellation of an order anytime{" "}
              <strong>before it is shipped</strong> by emailing{" "}
              <a
                href={`mailto:${SITE_CONFIG.supportEmail}`}
                className="font-semibold text-blue-600 hover:underline"
              >
                {SITE_CONFIG.supportEmail}
              </a>{" "}
              with your order number. Once dispatched, the order cannot be
              cancelled and will fall under our return policy.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              2. {SITE_CONFIG.returnWindowDays}-Day Return &amp; Exchange Window
            </h2>
            <p>
              Eligible products can be returned or exchanged within{" "}
              <strong>{SITE_CONFIG.returnWindowDays} days of delivery</strong>{" "}
              if unused, unwashed, and in original packaging with all tags and
              accessories intact. Perishable groceries, opened personal-care
              items, and final-sale items are non-returnable unless damaged or
              defective on arrival.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              3. Refund Timelines
            </h2>
            <p>
              Once your return is received and inspected, approved refunds for
              prepaid Razorpay orders are credited back to the original payment
              method (UPI/Card/Bank) within{" "}
              <strong>{SITE_CONFIG.refundProcessingDays}</strong>. For Cash on
              Delivery orders, refunds are issued via UPI or bank transfer after
              verification.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
