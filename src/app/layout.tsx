import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getCategories } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/utils";

export const metadata: Metadata = {
  title: "BazaarHub — Everything You Need, Delivered Fast",
  description:
    "Modern multi-category e-commerce marketplace built with Next.js, Supabase, Razorpay & Vercel.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await getCategories();
  const demoMode = !isSupabaseConfigured();

  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <CartProvider>
          <Header categories={categories} demoMode={demoMode} />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
