import crypto from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

// Configure this URL in Razorpay Dashboard -> Settings -> Webhooks:
//   https://your-domain.vercel.app/api/webhooks/razorpay
// Events to subscribe: payment.captured, payment.failed, refund.processed
export async function POST(request: Request) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return NextResponse.json(
        { error: "RAZORPAY_WEBHOOK_SECRET is not configured." },
        { status: 500 }
      );
    }

    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") ?? "";
    const eventId =
      request.headers.get("x-razorpay-event-id") ??
      crypto.createHash("sha256").update(rawBody).digest("hex");

    const expected = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const expectedBuf = Buffer.from(expected, "utf8");
    const receivedBuf = Buffer.from(signature, "utf8");

    if (
      expectedBuf.length !== receivedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, receivedBuf)
    ) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const eventType: string = payload.event ?? "unknown";
    const admin = createAdminClient();

    if (!admin) {
      return NextResponse.json({ received: true, note: "Supabase not configured" });
    }

    // Idempotency check — safely ignore duplicate webhook deliveries
    const { data: existing } = await admin
      .from("payment_events")
      .select("id")
      .eq("event_id", eventId)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    await admin.from("payment_events").insert({
      event_id: eventId,
      event_type: eventType,
      payload,
    });

    const paymentEntity = payload.payload?.payment?.entity;
    const rzpOrderId: string | undefined = paymentEntity?.order_id;
    const rzpPaymentId: string | undefined = paymentEntity?.id;

    if (rzpOrderId) {
      if (eventType === "payment.captured") {
        await admin
          .from("orders")
          .update({
            payment_status: "paid",
            order_status: "confirmed",
            razorpay_payment_id: rzpPaymentId ?? null,
          })
          .eq("razorpay_order_id", rzpOrderId);
      } else if (eventType === "payment.failed") {
        await admin
          .from("orders")
          .update({ payment_status: "failed" })
          .eq("razorpay_order_id", rzpOrderId);
      } else if (eventType === "refund.processed") {
        await admin
          .from("orders")
          .update({ payment_status: "refunded", order_status: "cancelled" })
          .eq("razorpay_order_id", rzpOrderId);
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
