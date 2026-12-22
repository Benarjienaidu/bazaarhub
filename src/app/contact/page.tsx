import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `Contact Us | ${SITE_CONFIG.name}`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Contact Us
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Need help with an order, return, or product question? Reach out to our
          customer support team anytime.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
            <Mail className="mb-2 h-5 w-5 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">Email Support</h2>
            <a
              href={`mailto:${SITE_CONFIG.supportEmail}`}
              className="mt-1 block text-sm font-medium text-blue-600 hover:underline"
            >
              {SITE_CONFIG.supportEmail}
            </a>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
            <Phone className="mb-2 h-5 w-5 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">Phone / WhatsApp</h2>
            <p className="mt-1 text-sm font-medium text-slate-700">
              {SITE_CONFIG.supportPhone}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
            <Clock className="mb-2 h-5 w-5 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900">Support Hours</h2>
            <p className="mt-1 text-sm text-slate-700">
              {SITE_CONFIG.supportHours}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
            <MapPin className="mb-2 h-5 w-5 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Registered Business Address
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              {SITE_CONFIG.businessLegalName}
              <br />
              {SITE_CONFIG.businessAddress}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
