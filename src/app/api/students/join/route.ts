import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const { code } = await req.json();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  // 1. Buscar al trainer por el código único
  const { data: trainer } = await supabaseAdmin
    .from("profiles")
    .select("id, max_students, full_name")
    .eq("class_code", code.trim().toUpperCase())
    .eq("role", "trainer")
    .single();

  if (!trainer) {
    return NextResponse.json(
      { error: "Código de clase inválido." },
      { status: 404 },
    );
  }

  // 2. Verificar si el alumno ya tuvo relación con este trainer (regla de bloqueo)
  const { data: existing } = await supabaseAdmin
    .from("enrollments")
    .select("status")
    .eq("trainer_id", trainer.id)
    .eq("student_id", user.id)
    .maybeSingle();

  if (existing?.status === "blocked") {
    return NextResponse.json(
      {
        error:
          "Fuiste dado de baja por el entrenador. Pedile que te vuelva a habilitar.",
      },
      { status: 403 },
    );
  }

  if (existing?.status === "active") {
    return NextResponse.json({ message: "Ya estás inscripto en esta clase." });
  }

  // 3. Verificar límite del plan del trainer
  const { count } = await supabaseAdmin
    .from("enrollments")
    .select("*", { count: "exact", head: true })
    .eq("trainer_id", trainer.id)
    .eq("status", "active");

  if ((count ?? 0) >= trainer.max_students) {
    return NextResponse.json(
      { error: "Esta clase alcanzó el límite máximo de alumnos de su plan." },
      { status: 400 },
    );
  }

  // 4. Inscribir al alumno
  const { error } = await supabaseAdmin.from("enrollments").insert({
    trainer_id: trainer.id,
    student_id: user.id,
    status: "active",
    payment_status: "pending",
  });

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    message: `Te uniste a la clase de ${trainer.full_name}`,
  });
}
