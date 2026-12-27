import { NextResponse } from "next/server";
import { Preference } from "mercadopago";
import { mpClient, PLANS } from "@/lib/mercadopago";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const { plan } = (await req.json()) as { plan: "pro" | "elite" };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user)
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const selected = PLANS[plan];
  if (!selected || selected.price === 0) {
    return NextResponse.json(
      { error: "Plan inválido para pago" },
      { status: 400 },
    );
  }

  const preference = new Preference(mpClient);
  const result = await preference.create({
    body: {
      items: [
        {
          id: plan,
          title: `FitCampus - Plan ${selected.name}`,
          quantity: 1,
          unit_price: selected.price,
          currency_id: "ARS",
        },
      ],
      external_reference: JSON.stringify({ trainer_id: user.id, plan }),
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_APP_URL}/campus?pago=ok`,
        failure: `${process.env.NEXT_PUBLIC_APP_URL}/campus?pago=error`,
        pending: `${process.env.NEXT_PUBLIC_APP_URL}/campus?pago=pendiente`,
      },
      auto_return: "approved",
      notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/mercadopago/webhook`,
    },
  });

  return NextResponse.json({ init_point: result.init_point });
}
