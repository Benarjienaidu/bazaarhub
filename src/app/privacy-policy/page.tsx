import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `Privacy Policy | ${SITE_CONFIG.name}`,
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Last updated: December 2026 · {SITE_CONFIG.businessLegalName}
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              1. Information We Collect
            </h2>
            <p>
              When you browse {SITE_CONFIG.name}, create an account, or place an
              order, we may collect your name, email address, phone number,
              shipping address, and order history. Payment card/UPI details are
              processed directly by <strong>Razorpay</strong> and are never
              stored on our servers.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              2. How We Use Your Information
            </h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>To process, confirm, pack, and deliver your orders.</li>
              <li>To send order updates, invoices, and customer support replies.</li>
              <li>To detect fraud and keep your account secure.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              3. Data Security &amp; Third-Party Sharing
            </h2>
            <p>
              We store data securely on Supabase (PostgreSQL with Row Level
              Security) and use HTTPS encryption across all pages. We only share
              necessary order details with trusted payment (Razorpay) and
              courier partners to fulfill your order. We never sell your personal
              information.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-bold text-slate-900">
              4. Your Rights &amp; Contact
            </h2>
            <p>
              To request access, correction, or deletion of your account data,
              email us at{" "}
              <a
                href={`mailto:${SITE_CONFIG.supportEmail}`}
                className="font-semibold text-blue-600 hover:underline"
              >
                {SITE_CONFIG.supportEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
