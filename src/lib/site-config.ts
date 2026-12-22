export const SITE_CONFIG = {
  name: "BazaarHub",
  tagline: "Shop Everything",
  description:
    "Your multi-category online marketplace for electronics, fashion, home essentials, appliances, beauty, fitness, books, and groceries.",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",

  // Replace these with your owner's real business details before Razorpay KYC!
  supportEmail: "support@bazaarhub.example",
  supportPhone: "+91 98765 43210",
  supportHours: "Mon – Sat, 9:30 AM – 6:30 PM IST",
  businessLegalName: "BazaarHub Retail Pvt. Ltd.",
  businessAddress:
    "42, 100 Feet Road, Indiranagar, Bengaluru, Karnataka - 560038, India",
  gstin: "Update GSTIN before going live",

  // Store rules
  freeShippingThreshold: 499,
  flatShippingFee: 49,
  returnWindowDays: 7,
  refundProcessingDays: "5–7 business days",
  estimatedDeliveryDays: "2–5 business days",
} as const;
