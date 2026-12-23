import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { getDemoOrdersMutable } from "@/lib/store";
import type { Order } from "@/lib/types";
import { createAdminClient } from "@/lib/supabase/server";
import { isRazorpayConfigured } from "@/lib/utils";

const VerifySchema = z.object({
  orderId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  demoSimulation: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const parsed = VerifySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Missing payment verification fields." },
        { status: 400 }
      );
    }

    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      demoSimulation,
    } = parsed.data;

    const rzpLive = isRazorpayConfigured();

    if (rzpLive) {
      const secret = process.env.RAZORPAY_KEY_SECRET!;
      const expected = crypto
        .createHmac("sha256", secret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      const expectedBuf = Buffer.from(expected, "utf8");
      const receivedBuf = Buffer.from(razorpay_signature, "utf8");

      if (
        expectedBuf.length !== receivedBuf.length ||
        !crypto.timingSafeEqual(expectedBuf, receivedBuf)
      ) {
        return NextResponse.json(
          { error: "Invalid Razorpay payment signature." },
          { status: 400 }
        );
      }
    } else if (!demoSimulation) {
      return NextResponse.json(
        { error: "Razorpay keys are not configured." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    if (admin) {
      const { data: order, error: fetchErr } = await admin
        .from("orders")
        .select("*, order_items(*)")
        .eq("id", orderId)
        .single();

      if (fetchErr || !order) {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }

      // Guard: ensure the payment signature belongs to THIS exact order
      if (order.razorpay_order_id && order.razorpay_order_id !== razorpay_order_id) {
        return NextResponse.json(
          { error: "Razorpay order ID mismatch." },
          { status: 400 }
        );
      }

      // Guard: never allow simulated verification against a live Razorpay order
      if (!rzpLive && !String(order.razorpay_order_id || "").startsWith("order_demo_")) {
        return NextResponse.json(
          { error: "Demo verification rejected for non-demo order." },
          { status: 400 }
        );
      }

      if (order.payment_status !== "paid") {
        await admin
          .from("orders")
          .update({
            payment_status: "paid",
            order_status: "confirmed",
            razorpay_payment_id,
            razorpay_signature,
          })
          .eq("id", orderId);

        const items = Array.isArray(order.order_items) ? order.order_items : [];
        for (const item of items) {
          if (item.product_id) {
            await admin.rpc("decrement_product_stock", {
              p_product_id: item.product_id,
              p_qty: Number(item.quantity),
            });
          }
        }
      }

      const confirmedOrder = {
        ...order,
        items: order.order_items ?? [],
        payment_status: "paid",
        order_status: "confirmed",
        razorpay_payment_id,
      } as Order;

      void sendOrderConfirmationEmail(confirmedOrder);

      return NextResponse.json({
        verified: true,
        order: confirmedOrder,
      });
    }

    // Demo fallback
    const orders = getDemoOrdersMutable();
    const match = orders.find((o) => o.id === orderId);
    if (match) {
      match.payment_status = "paid";
      match.order_status = "confirmed";
      match.razorpay_payment_id = razorpay_payment_id;
    }

    return NextResponse.json({
      verified: true,
      order: match ?? {
        id: orderId,
        payment_status: "paid",
        order_status: "confirmed",
        razorpay_payment_id,
      },
    });
  } catch (err) {
    console.error("Razorpay verify error:", err);
    return NextResponse.json(
      { error: "Payment verification failed." },
      { status: 500 }
    );
  }
}
