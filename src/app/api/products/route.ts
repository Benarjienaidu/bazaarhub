import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getCategories,
  getDemoProductsMutable,
  getProducts,
} from "@/lib/store";
import { createAdminClient, getAuthenticatedUser } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";
import { slugify } from "@/lib/utils";

const ProductSchema = z.object({
  category_id: z.string().min(1),
  brand: z.string().min(1).default(""),
  title: z.string().min(2),
  short_description: z.string().default(""),
  description: z.string().default(""),
  price: z.number().nonnegative(),
  mrp: z.number().nonnegative(),
  gst_rate: z.number().min(0).max(28).default(18),
  stock: z.number().int().min(0).default(0),
  images: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
  specs: z.record(z.string(), z.string()).default({}),
  tags: z.array(z.string()).default([]),
  is_featured: z.boolean().default(false),
  is_deal: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const products = await getProducts({
    category: searchParams.get("category") ?? undefined,
    search: searchParams.get("q") ?? undefined,
    includeInactive: searchParams.get("all") === "1",
  });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  try {
    const { isAdmin, configured } = await getAuthenticatedUser();
    if (configured && !isAdmin) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      );
    }

    const parsed = ProductSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product data.", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const mrp = Math.max(input.mrp, input.price);
    const slug = `${slugify(input.title)}-${Math.random().toString(36).slice(2, 6)}`;
    const images =
      input.images.length > 0 ? input.images : ["/products/smartphone.svg"];

    const admin = createAdminClient();
    if (admin) {
      const { data, error } = await admin
        .from("products")
        .insert({
          category_id: input.category_id,
          brand: input.brand,
          title: input.title,
          slug,
          short_description: input.short_description,
          description: input.description,
          price: input.price,
          mrp,
          gst_rate: input.gst_rate,
          stock: input.stock,
          images,
          highlights: input.highlights,
          specs: input.specs,
          tags: input.tags,
          is_featured: input.is_featured,
          is_deal: input.is_deal,
          is_active: input.is_active,
        })
        .select("*, categories(name, slug)")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ product: data }, { status: 201 });
    }

    const categories = await getCategories();
    const cat = categories.find((c) => c.id === input.category_id);
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      category_id: input.category_id,
      category_name: cat?.name,
      category_slug: cat?.slug,
      brand: input.brand,
      title: input.title,
      slug,
      short_description: input.short_description,
      description: input.description,
      price: input.price,
      mrp,
      gst_rate: input.gst_rate,
      stock: input.stock,
      rating: 4.5,
      review_count: 0,
      images,
      highlights: input.highlights,
      specs: input.specs,
      tags: input.tags,
      is_featured: input.is_featured,
      is_deal: input.is_deal,
      is_active: input.is_active,
      created_at: new Date().toISOString(),
    };

    getDemoProductsMutable().unshift(newProduct);
    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
