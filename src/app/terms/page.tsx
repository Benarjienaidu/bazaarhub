import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `Terms & Conditions | ${SITE_CONFIG.name}`,
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Last updated: December 2026 · {SITE_CONFIG.businessLegalName}
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or purchasing from {SITE_CONFIG.name}, you agree to
              be bound by these Terms &amp; Conditions, our Privacy Policy,
              Shipping Policy, and Return &amp; Refund Policy.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              2. Pricing &amp; Product Information
            </h2>
            <p>
              All prices are listed in Indian Rupees (INR) and are inclusive of
              applicable GST unless stated otherwise. We strive for accuracy in
              images and specifications; however, we reserve the right to cancel
              and refund any order placed due to a clear pricing or stock error.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              3. Orders &amp; Payments
            </h2>
            <p>
              Orders are confirmed only after successful online payment
              verification via Razorpay or confirmation of Cash on Delivery
              (COD). All totals and promo discounts are verified server-side.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              4. User Accounts &amp; Conduct
            </h2>
            <p>
              You are responsible for keeping your account credentials
              confidential. Fraudulent activity or misuse of coupon codes may
              result in order cancellation or account suspension.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              5. Governing Law
            </h2>
            <p>
              These terms are governed by the laws of India. Any disputes are
              subject to the jurisdiction of courts at our registered business
              location: {SITE_CONFIG.businessAddress}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
