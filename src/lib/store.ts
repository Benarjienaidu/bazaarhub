import {
  DEMO_CATEGORIES,
  DEMO_COUPONS,
  DEMO_ORDERS,
  DEMO_PRODUCTS,
  DEMO_REVIEWS,
} from "./demo-data";
import { createClient } from "./supabase/server";
import type { Category, Coupon, Order, Product, ProductVariant, Review } from "./types";

// In-memory store fallback when Supabase keys are not yet configured.
// Note: resets on serverless cold start; connect Supabase for persistent storage.
const g = globalThis as typeof globalThis & {
  __bazaarDemoProducts?: Product[];
  __bazaarDemoCategories?: Category[];
  __bazaarDemoOrders?: Order[];
  __bazaarDemoCoupons?: Coupon[];
};

export function getDemoProductsMutable(): Product[] {
  if (!g.__bazaarDemoProducts) {
    g.__bazaarDemoProducts = DEMO_PRODUCTS.map((p) => ({
      ...p,
      specs: { ...p.specs },
      images: [...p.images],
      highlights: [...p.highlights],
      tags: [...p.tags],
      variants: p.variants ? p.variants.map((v) => ({ ...v })) : undefined,
    }));
  }
  return g.__bazaarDemoProducts;
}

export function getDemoCategoriesMutable(): Category[] {
  if (!g.__bazaarDemoCategories) {
    g.__bazaarDemoCategories = DEMO_CATEGORIES.map((c) => ({ ...c }));
  }
  return g.__bazaarDemoCategories;
}

export function getDemoOrdersMutable(): Order[] {
  if (!g.__bazaarDemoOrders) {
    g.__bazaarDemoOrders = DEMO_ORDERS.map((o) => ({ ...o }));
  }
  return g.__bazaarDemoOrders;
}

export function getDemoCouponsMutable(): Coupon[] {
  if (!g.__bazaarDemoCoupons) {
    g.__bazaarDemoCoupons = DEMO_COUPONS.map((c) => ({ ...c }));
  }
  return g.__bazaarDemoCoupons;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  if (!supabase) return getDemoCategoriesMutable().filter((c) => c.is_active);

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return getDemoCategoriesMutable().filter((c) => c.is_active);
  }
  return data as Category[];
}

export type ProductQuery = {
  category?: string;
  search?: string;
  sort?: "relevance" | "price_asc" | "price_desc" | "rating" | "newest";
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  brand?: string;
  featured?: boolean;
  deals?: boolean;
  includeInactive?: boolean;
};

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  const supabase = await createClient();

  if (supabase) {
    try {
      let q = supabase
        .from("products")
        .select("*, categories(name, slug), product_variants(*)");

      if (!query.includeInactive) q = q.eq("is_active", true);
      if (query.featured) q = q.eq("is_featured", true);
      if (query.deals) q = q.eq("is_deal", true);
      if (query.brand) q = q.ilike("brand", query.brand);
      if (typeof query.minPrice === "number") q = q.gte("price", query.minPrice);
      if (typeof query.maxPrice === "number") q = q.lte("price", query.maxPrice);
      if (typeof query.minRating === "number") q = q.gte("rating", query.minRating);
      if (query.search) {
        const clean = query.search.replace(/[,()*%\\]/g, " ").trim().slice(0, 80);
        if (clean) {
          q = q.or(
            `title.ilike.%${clean}%,brand.ilike.%${clean}%,short_description.ilike.%${clean}%`
          );
        }
      }

      if (query.sort === "price_asc") q = q.order("price", { ascending: true });
      else if (query.sort === "price_desc") q = q.order("price", { ascending: false });
      else if (query.sort === "rating") q = q.order("rating", { ascending: false });
      else q = q.order("created_at", { ascending: false });

      const { data, error } = await q;
      if (!error && data && data.length > 0) {
        const mapped = data.map((row: Record<string, unknown>) => {
          const cat = row.categories as { name?: string; slug?: string } | null;
          return {
            ...(row as unknown as Product),
            price: Number(row.price),
            mrp: Number(row.mrp),
            rating: Number(row.rating),
            category_name: cat?.name,
            category_slug: cat?.slug,
            variants: Array.isArray(row.product_variants)
              ? (row.product_variants as Array<Record<string, unknown>>).map((v) => ({
                  ...(v as unknown as ProductVariant),
                  price: Number(v.price),
                  mrp: Number(v.mrp),
                }))
              : undefined,
          } as Product;
        });

        if (query.category) {
          return mapped.filter((p) => p.category_slug === query.category);
        }
        return mapped;
      }
    } catch {
      // Fall back to demo catalog
    }
  }

  let items = getDemoProductsMutable().filter(
    (p) => query.includeInactive || p.is_active
  );

  if (query.category) {
    items = items.filter((p) => p.category_slug === query.category);
  }
  if (query.featured) {
    items = items.filter((p) => p.is_featured);
  }
  if (query.deals) {
    items = items.filter((p) => p.is_deal);
  }
  if (query.brand) {
    const b = query.brand.toLowerCase();
    items = items.filter((p) => p.brand.toLowerCase() === b);
  }
  if (typeof query.minPrice === "number") {
    items = items.filter((p) => p.price >= query.minPrice!);
  }
  if (typeof query.maxPrice === "number") {
    items = items.filter((p) => p.price <= query.maxPrice!);
  }
  if (typeof query.minRating === "number") {
    items = items.filter((p) => p.rating >= query.minRating!);
  }
  if (query.search) {
    const needle = query.search.toLowerCase().trim();
    items = items.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        p.brand.toLowerCase().includes(needle) ||
        p.short_description.toLowerCase().includes(needle) ||
        (p.category_name ?? "").toLowerCase().includes(needle) ||
        p.tags.some((t) => t.toLowerCase().includes(needle))
    );
  }

  switch (query.sort) {
    case "price_asc":
      return [...items].sort((a, b) => a.price - b.price);
    case "price_desc":
      return [...items].sort((a, b) => b.price - a.price);
    case "rating":
      return [...items].sort((a, b) => b.rating - a.rating);
    case "newest":
      return [...items].reverse();
    default:
      return items;
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*, categories(name, slug), product_variants(*)")
      .eq("slug", slug)
      .maybeSingle();

    if (!error && data) {
      const row = data as Record<string, unknown>;
      const cat = row.categories as { name?: string; slug?: string } | null;
      return {
        ...(row as unknown as Product),
        price: Number(row.price),
        mrp: Number(row.mrp),
        rating: Number(row.rating),
        category_name: cat?.name,
        category_slug: cat?.slug,
        variants: Array.isArray(row.product_variants)
          ? (row.product_variants as Array<Record<string, unknown>>).map((v) => ({
              ...(v as unknown as NonNullable<Product["variants"]>[number]),
              price: Number(v.price),
              mrp: Number(v.mrp),
            }))
          : undefined,
      } as Product;
    }
  }

  return getDemoProductsMutable().find((p) => p.slug === slug) ?? null;
}

export async function getReviewsForProduct(productId: string): Promise<Review[]> {
  const supabase = await createClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    if (!error && data) return data as Review[];
  }
  return DEMO_REVIEWS.filter((r) => r.product_id === productId);
}

export function validateCouponFromList(
  coupons: Coupon[],
  rawCode: string,
  subtotal: number
): { valid: true; coupon: Coupon; discount: number } | { valid: false; error: string } {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { valid: false, error: "Please enter a coupon code." };

  const coupon = coupons.find((c) => c.code.toUpperCase() === code && c.is_active);
  if (!coupon) return { valid: false, error: "Invalid or inactive coupon code." };

  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return { valid: false, error: "This coupon has expired." };
  }
  if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
    return { valid: false, error: "This coupon usage limit has been reached." };
  }
  if (subtotal < coupon.min_order_amount) {
    return {
      valid: false,
      error: `Minimum order of ₹${coupon.min_order_amount.toLocaleString("en-IN")} required.`,
    };
  }

  const rawDiscount =
    coupon.discount_type === "percent"
      ? Math.round((subtotal * coupon.discount_value) / 100)
      : coupon.discount_value;

  const capped = coupon.max_discount_amount
    ? Math.min(rawDiscount, coupon.max_discount_amount)
    : rawDiscount;

  return { valid: true, coupon, discount: Math.min(capped, subtotal) };
}
