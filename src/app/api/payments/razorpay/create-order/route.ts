import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { z } from "zod";
import { sendOrderConfirmationEmail } from "@/lib/email";
import {
  getDemoCouponsMutable,
  getDemoOrdersMutable,
  getDemoProductsMutable,
  validateCouponFromList,
} from "@/lib/store";
import { createAdminClient, getAuthenticatedUser } from "@/lib/supabase/server";
import type { Coupon, Order, OrderItemSnapshot } from "@/lib/types";
import {
  calculateShipping,
  generateOrderNumber,
  isRazorpayConfigured,
} from "@/lib/utils";

const CreateOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().nullable().optional(),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1),
  address: z.object({
    full_name: z.string().min(2),
    phone: z.string().min(8).max(15),
    email: z.string().email(),
    line1: z.string().min(4),
    line2: z.string().optional(),
    city: z.string().min(2),
    state: z.string().min(2),
    pincode: z.string().regex(/^\d{6}$/),
  }),
  couponCode: z.string().optional(),
  paymentMethod: z.enum(["razorpay", "cod"]),
});

export async function POST(request: Request) {
  try {
    const parsed = CreateOrderSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid checkout details.",
          details: parsed.error.issues.map((i) => i.message),
        },
        { status: 400 }
      );
    }

    const { items, address, couponCode, paymentMethod } = parsed.data;
    const { user } = await getAuthenticatedUser();
    const admin = createAdminClient();

    // ------------------------------------------------------------------
    // CRITICAL SECURITY RULE: Always recompute prices, discounts & totals
    // on the server from authoritative database/catalog records!
    // ------------------------------------------------------------------
    const snapshots: OrderItemSnapshot[] = [];
    let subtotal = 0;

    if (admin) {
      const productIds = Array.from(new Set(items.map((i) => i.productId)));
      const { data: dbProducts, error } = await admin
        .from("products")
        .select("*, product_variants(*)")
        .in("id", productIds);

      if (error || !dbProducts) {
        return NextResponse.json(
          { error: "Failed to load products for checkout." },
          { status: 500 }
        );
      }

      for (const reqItem of items) {
        const prod = dbProducts.find((p) => p.id === reqItem.productId);
        if (!prod || !prod.is_active) {
          return NextResponse.json(
            { error: "One of the items in your cart is unavailable." },
            { status: 400 }
          );
        }
        const variants = Array.isArray(prod.product_variants)
          ? prod.product_variants
          : [];
        const variant = reqItem.variantId
          ? variants.find((v: { id: string }) => v.id === reqItem.variantId)
          : null;

        const unitPrice = Number(variant?.price ?? prod.price);
        const mrp = Number(variant?.mrp ?? prod.mrp);
        const availableStock = Number(variant?.stock ?? prod.stock);

        if (availableStock < reqItem.quantity) {
          return NextResponse.json(
            { error: `Insufficient stock for "${prod.title}".` },
            { status: 400 }
          );
        }

        const lineTotal = unitPrice * reqItem.quantity;
        subtotal += lineTotal;

        snapshots.push({
          product_id: prod.id,
          variant_id: variant?.id ?? null,
          title: prod.title,
          variant_label: variant?.label ?? null,
          image_url:
            variant?.image_url ||
            (Array.isArray(prod.images) ? prod.images[0] : "") ||
            "/products/smartphone.svg",
          quantity: reqItem.quantity,
          unit_price: unitPrice,
          mrp,
          line_total: lineTotal,
        });
      }
    } else {
      const demoProducts = getDemoProductsMutable();
      for (const reqItem of items) {
        const prod = demoProducts.find((p) => p.id === reqItem.productId);
        if (!prod) {
          return NextResponse.json(
            { error: "Product not found in demo catalog." },
            { status: 400 }
          );
        }
        const variant = reqItem.variantId
          ? prod.variants?.find((v) => v.id === reqItem.variantId)
          : null;
        const unitPrice = variant?.price ?? prod.price;
        const mrp = variant?.mrp ?? prod.mrp;
        const lineTotal = unitPrice * reqItem.quantity;
        subtotal += lineTotal;

        snapshots.push({
          product_id: prod.id,
          variant_id: variant?.id ?? null,
          title: prod.title,
          variant_label: variant?.label ?? null,
          image_url: variant?.image_url || prod.images[0] || "/products/smartphone.svg",
          quantity: reqItem.quantity,
          unit_price: unitPrice,
          mrp,
          line_total: lineTotal,
        });
      }
    }

    // Validate coupon server-side
    let discountAmount = 0;
    let appliedCouponCode: string | null = null;

    if (couponCode?.trim()) {
      let coupons: Coupon[] = getDemoCouponsMutable();
      if (admin) {
        const { data } = await admin
          .from("coupons")
          .select("*")
          .eq("is_active", true);
        if (data) {
          coupons = data.map((c: Record<string, unknown>) => ({
            ...(c as unknown as Coupon),
            discount_value: Number(c.discount_value),
            min_order_amount: Number(c.min_order_amount),
            max_discount_amount:
              c.max_discount_amount !== null ? Number(c.max_discount_amount) : null,
          }));
        }
      }
      const cRes = validateCouponFromList(coupons, couponCode, subtotal);
      if (cRes.valid) {
        discountAmount = cRes.discount;
        appliedCouponCode = cRes.coupon.code;
      }
    }

    const shippingAmount = calculateShipping(subtotal);
    const totalAmount = Math.max(0, Math.round(subtotal - discountAmount + shippingAmount));
    const orderNumber = generateOrderNumber();

    // Cash on Delivery path
    if (paymentMethod === "cod") {
      const orderRecord: Order = {
        id: crypto.randomUUID(),
        order_number: orderNumber,
        user_id: user?.id ?? null,
        customer_email: address.email,
        customer_name: address.full_name,
        customer_phone: address.phone,
        shipping_address: address,
        items: snapshots,
        subtotal,
        discount_amount: discountAmount,
        shipping_amount: shippingAmount,
        total_amount: totalAmount,
        coupon_code: appliedCouponCode,
        payment_method: "cod",
        payment_status: "pending",
        order_status: "confirmed",
        created_at: new Date().toISOString(),
      };

      if (admin) {
        const { data: savedOrder, error: orderErr } = await admin
          .from("orders")
          .insert({
            id: orderRecord.id,
            order_number: orderRecord.order_number,
            user_id: orderRecord.user_id,
            customer_email: orderRecord.customer_email,
            customer_name: orderRecord.customer_name,
            customer_phone: orderRecord.customer_phone,
            shipping_address: orderRecord.shipping_address,
            subtotal,
            discount_amount: discountAmount,
            shipping_amount: shippingAmount,
            total_amount: totalAmount,
            coupon_code: appliedCouponCode,
            payment_method: "cod",
            payment_status: "pending",
            order_status: "confirmed",
          })
          .select()
          .single();

        if (orderErr || !savedOrder) {
          return NextResponse.json(
            { error: "Failed to save order." },
            { status: 500 }
          );
        }

        await admin.from("order_items").insert(
          snapshots.map((s) => ({
            order_id: savedOrder.id,
            ...s,
          }))
        );

        for (const s of snapshots) {
          await admin.rpc("decrement_product_stock", {
            p_product_id: s.product_id,
            p_qty: s.quantity,
          });
        }
      } else {
        getDemoOrdersMutable().unshift(orderRecord);
      }

      void sendOrderConfirmationEmail(orderRecord);

      return NextResponse.json({
        mode: "cod",
        order: orderRecord,
      });
    }

    // Razorpay online payment path
    const rzpLive = isRazorpayConfigured();
    let razorpayOrderId = `order_demo_${Date.now()}`;

    if (rzpLive) {
      const razorpay = new Razorpay({
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        key_secret: process.env.RAZORPAY_KEY_SECRET!,
      });

      const rzpOrder = await razorpay.orders.create({
        amount: totalAmount * 100, // Razorpay expects paise
        currency: "INR",
        receipt: orderNumber,
        notes: {
          order_number: orderNumber,
          customer_email: address.email,
        },
      });
      razorpayOrderId = rzpOrder.id;
    }

    const pendingOrder: Order = {
      id: crypto.randomUUID(),
      order_number: orderNumber,
      user_id: user?.id ?? null,
      customer_email: address.email,
      customer_name: address.full_name,
      customer_phone: address.phone,
      shipping_address: address,
      items: snapshots,
      subtotal,
      discount_amount: discountAmount,
      shipping_amount: shippingAmount,
      total_amount: totalAmount,
      coupon_code: appliedCouponCode,
      payment_method: "razorpay",
      payment_status: "pending",
      order_status: "pending",
      razorpay_order_id: razorpayOrderId,
      created_at: new Date().toISOString(),
    };

    if (admin) {
      const { error: insertErr } = await admin.from("orders").insert({
        id: pendingOrder.id,
        order_number: pendingOrder.order_number,
        user_id: pendingOrder.user_id,
        customer_email: pendingOrder.customer_email,
        customer_name: pendingOrder.customer_name,
        customer_phone: pendingOrder.customer_phone,
        shipping_address: pendingOrder.shipping_address,
        subtotal,
        discount_amount: discountAmount,
        shipping_amount: shippingAmount,
        total_amount: totalAmount,
        coupon_code: appliedCouponCode,
        payment_method: "razorpay",
        payment_status: "pending",
        order_status: "pending",
        razorpay_order_id: razorpayOrderId,
      });

      if (insertErr) {
        return NextResponse.json(
          { error: "Failed to initialize order." },
          { status: 500 }
        );
      }

      await admin.from("order_items").insert(
        snapshots.map((s) => ({
          order_id: pendingOrder.id,
          ...s,
        }))
      );
    } else {
      getDemoOrdersMutable().unshift(pendingOrder);
    }

    return NextResponse.json({
      mode: rzpLive ? "live" : "demo",
      keyId: rzpLive ? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID : null,
      amountPaise: totalAmount * 100,
      currency: "INR",
      razorpayOrderId,
      order: pendingOrder,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json(
      { error: "Unable to create payment order." },
      { status: 500 }
    );
  }
}
