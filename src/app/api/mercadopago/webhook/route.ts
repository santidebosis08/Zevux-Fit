import { NextResponse } from "next/server";
import { Payment } from "mercadopago";
import { mpClient, PLANS } from "@/lib/mercadopago";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const url = new URL(req.url);
  const topic = url.searchParams.get("topic") || url.searchParams.get("type");
  const id = url.searchParams.get("id") || url.searchParams.get("data.id");

  if (topic === "payment" && id) {
    const payment = new Payment(mpClient);
    const data = await payment.get({ id });

    if (data.status === "approved" && data.external_reference) {
      const { trainer_id, plan } = JSON.parse(data.external_reference) as {
        trainer_id: string;
        plan: "pro" | "elite";
      };

      // Registrar el pago
      await supabaseAdmin.from("subscription_payments").upsert({
        trainer_id,
        plan,
        amount: data.transaction_amount ?? PLANS[plan].price,
        mp_payment_id: String(data.id),
        status: data.status,
      });

      // Actualizar el plan del trainer
      await supabaseAdmin
        .from("profiles")
        .update({
          plan,
          max_students: PLANS[plan].maxStudents,
          subscription_status: "active",
        })
        .eq("id", trainer_id);
    }
  }

  return NextResponse.json({ received: true });
}
