// Supabase Edge Function — Create AssanPay payment request
// Deploy: supabase functions deploy assanpay-create --no-verify-jwt

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const ASSANPAY_MERCHANT_ID = Deno.env.get("ASSANPAY_MERCHANT_ID") || "";
const ASSANPAY_SECRET_KEY = Deno.env.get("ASSANPAY_SECRET_KEY") || "";
const ASSANPAY_API_URL = "https://assanpay.com/api/v1/payment"; // replace with actual

serve(async (req) => {
  try {
    const { order_id, amount, customer_email, customer_name, callback_url } = await req.json();

    if (!order_id || !amount) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400 });
    }

    const payload = {
      merchant_id: ASSANPAY_MERCHANT_ID,
      order_id,
      amount,
      currency: "PKR",
      customer_email,
      customer_name,
      callback_url,
      hash: await createHash(order_id, amount, ASSANPAY_SECRET_KEY),
    };

    // In production, POST to AssanPay API:
    // const resp = await fetch(ASSANPAY_API_URL, { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } });
    // const data = await resp.json();

    // Placeholder response
    return new Response(
      JSON.stringify({ success: true, payment_url: `https://assanpay.com/checkout?order_id=${order_id}` }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});

async function createHash(orderId: string, amount: number, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${orderId}|${amount}|${secret}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
