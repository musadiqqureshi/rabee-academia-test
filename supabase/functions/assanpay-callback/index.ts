// Supabase Edge Function — AssanPay payment callback
// Deploy: supabase functions deploy assanpay-callback --no-verify-jwt

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

serve(async (req) => {
  try {
    const body = await req.json();
    const { order_id, transaction_id, status, amount } = body;

    // Extract enrollment_id from order_id (e.g., "ENR-<uuid>")
    const enrollmentId = order_id?.replace("ENR-", "");

    if (!enrollmentId || !status) {
      return new Response(JSON.stringify({ error: "Invalid callback data" }), { status: 400 });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

    if (status === "completed") {
      // Update payment record
      await supabase.from("payments").insert({
        enrollment_id: enrollmentId,
        amount,
        payment_method: "assanpay",
        transaction_id,
        status: "completed",
      });

      // Update enrollment payment status
      await supabase.from("enrollments").update({ payment_status: "paid" }).eq("id", enrollmentId);

      // Notify admin
      const { data: enrollment } = await supabase
        .from("enrollments")
        .select("student_id")
        .eq("id", enrollmentId)
        .single();

      if (enrollment) {
        const { data: admins } = await supabase
          .from("profiles")
          .select("id")
          .eq("role", "admin");

        if (admins) {
          const notifications = admins.map((a) => ({
            user_id: a.id,
            title: "New Payment Received",
            message: `Payment of PKR ${amount} completed via AssanPay. Transaction: ${transaction_id}`,
            type: "payment",
          }));
          await supabase.from("notifications").insert(notifications);
        }
      }
    }

    return new Response(JSON.stringify({ success: true }), { headers: { "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
