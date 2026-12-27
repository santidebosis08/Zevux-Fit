// src/app/campus/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function generateClassCode() {
  const token = crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
  return `FIT-${token}`;
}

export async function regenerateClassCodeAction() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false as const, error: "No autenticado." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "trainer") {
    return {
      ok: false as const,
      error: "Solo los profesores pueden regenerar el código de clase.",
    };
  }

  // Reintenta hasta 5 veces por si llegara a colisionar el índice único
  for (let attempt = 0; attempt < 5; attempt++) {
    const nextCode = generateClassCode();

    const { data, error } = await supabase
      .from("profiles")
      .update({ class_code: nextCode })
      .eq("id", user.id)
      .eq("role", "trainer")
      .select("class_code")
      .maybeSingle();

    if (!error && data?.class_code) {
      revalidatePath("/campus");
      return { ok: true as const, classCode: data.class_code };
    }

    if (error?.code !== "23505") {
      return {
        ok: false as const,
        error: error?.message ?? "No se pudo actualizar el código.",
      };
    }
  }

  return {
    ok: false as const,
    error: "No se pudo generar un código único. Intentá de nuevo.",
  };
}
