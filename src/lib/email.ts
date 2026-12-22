import type { Order } from "./types";
import { SITE_CONFIG } from "./site-config";
import { formatINR } from "./utils";

// Sends an order confirmation email via Resend when RESEND_API_KEY is configured.
// Safely no-ops if keys are not added yet (zero extra npm dependencies needed).
export async function sendOrderConfirmationEmail(order: Order): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !order.customer_email) return;

  const from =
    process.env.RESEND_FROM_EMAIL ||
    `${SITE_CONFIG.name} <onboarding@resend.dev>`;

  const itemsHtml = order.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">${i.title}${
          i.variant_label ? ` (${i.variant_label})` : ""
        } × ${i.quantity}</td>
          <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">${formatINR(
            i.line_total
          )}</td>
        </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;">
      <h1 style="font-size:22px;margin:0 0 8px;">Order Confirmed!</h1>
      <p style="color:#475569;margin:0 0 16px;">Hi ${order.customer_name}, thanks for shopping with ${SITE_CONFIG.name}. Your order <strong>${order.order_number}</strong> is confirmed.</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${itemsHtml}
        <tr>
          <td style="padding:12px 0;font-weight:700;">Total (${order.payment_method.toUpperCase()} · ${order.payment_status.toUpperCase()})</td>
          <td style="padding:12px 0;text-align:right;font-weight:800;font-size:16px;">${formatINR(
            order.total_amount
          )}</td>
        </tr>
      </table>
      <p style="font-size:13px;color:#475569;margin-top:20px;">
        Delivering to: ${order.shipping_address.line1}, ${order.shipping_address.city}, ${order.shipping_address.state} - ${order.shipping_address.pincode}
      </p>
      <p style="font-size:12px;color:#94a3b8;margin-top:24px;">Questions? Reply or contact ${SITE_CONFIG.supportEmail}</p>
    </div>
  `;

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [order.customer_email],
        subject: `Order Confirmed — ${order.order_number} | ${SITE_CONFIG.name}`,
        html,
      }),
    });
  } catch (err) {
    console.error("Failed to send confirmation email:", err);
  }
}
