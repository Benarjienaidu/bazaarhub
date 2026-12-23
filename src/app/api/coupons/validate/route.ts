import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { getDemoCouponsMutable, validateCouponFromList } from "@/lib/store";
import type { Coupon } from "@/lib/types";

const BodySchema = z.object({
  code: z.string().min(1).max(40),
  subtotal: z.number().nonnegative().max(10_000_000),
});

export async function POST(request: Request) {
  try {
    const parsed = BodySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, error: "Please enter a valid coupon code." },
        { status: 400 }
      );
    }

    const { code, subtotal } = parsed.data;
    const admin = createAdminClient();
    let coupons: Coupon[] = getDemoCouponsMutable();

    if (admin) {
      const { data } = await admin
        .from("coupons")
        .select("*")
        .eq("is_active", true);
      if (data && data.length > 0) {
        coupons = data.map((c: Record<string, unknown>) => ({
          ...(c as unknown as Coupon),
          discount_value: Number(c.discount_value),
          min_order_amount: Number(c.min_order_amount),
          max_discount_amount:
            c.max_discount_amount !== null ? Number(c.max_discount_amount) : null,
        }));
      }
    }

    const result = validateCouponFromList(coupons, code, subtotal);
    if (!result.valid) {
      return NextResponse.json(result, { status: 400 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { valid: false, error: "Coupon validation failed." },
      { status: 500 }
    );
  }
}
