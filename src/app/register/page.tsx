"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [role, setRole] = useState<"trainer" | "student">("trainer");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState<"free" | "pro" | "elite">("free");
  const [classCode, setClassCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });
    if (signUpError || !data.user) {
      setError(signUpError?.message || "Error al registrarse");
      setLoading(false);
      return;
    }

    const generatedCode =
      role === "trainer"
        ? `FIT-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
        : null;

    await supabase.from("profiles").insert({
      id: data.user.id,
      role,
      full_name: fullName,
      email,
      class_code: generatedCode,
      plan: "free",
      max_students: 5,
    });

    if (role === "student") {
      const res = await fetch("/api/students/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: classCode }),
      });
      if (!res.ok) {
        const body = await res.json();
        setError(body.error);
        setLoading(false);
        return;
      }
      router.push("/alumno");
      return;
    }

    // Si el trainer eligió plan pago, redirigir a Mercado Pago
    if (plan !== "free") {
      const res = await fetch("/api/mercadopago/create-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const { init_point } = await res.json();
      if (init_point) {
        window.location.href = init_point;
        return;
      }
    }

    router.push("/campus");
  }

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-[#111113] border border-zinc-800 p-8 rounded-2xl space-y-4"
      >
        <h1 className="text-2xl font-bold text-center">
          Crear cuenta en <span className="text-emerald-500">FitCampus</span>
        </h1>

        <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-900 rounded-xl">
          <button
            type="button"
            onClick={() => setRole("trainer")}
            className={`py-2 rounded-lg text-sm font-semibold ${role === "trainer" ? "bg-emerald-500 text-black" : "text-zinc-400"}`}
          >
            Personal Trainer
          </button>
          <button
            type="button"
            onClick={() => setRole("student")}
            className={`py-2 rounded-lg text-sm font-semibold ${role === "student" ? "bg-emerald-500 text-black" : "text-zinc-400"}`}
          >
            Alumno
          </button>
        </div>

        <input
          required
          placeholder="Nombre completo"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm"
        />
        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm"
        />
        <input
          required
          type="password"
          placeholder="Contraseña (mín. 6 caracteres)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm"
        />

        {role === "trainer" ? (
          <select
            value={plan}
            onChange={(e) =>
              setPlan(e.target.value as "free" | "pro" | "elite")
            }
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm"
          >
            <option value="free">Starter: 0–5 alumnos (Gratis)</option>
            <option value="pro">Pro: 6–50 alumnos ($15.000 ARS/mes)</option>
            <option value="elite">
              Elite: 51–100 alumnos ($30.000 ARS/mes)
            </option>
          </select>
        ) : (
          <input
            required
            placeholder="Código único de tu clase (ej: FIT-AB12C)"
            value={classCode}
            onChange={(e) => setClassCode(e.target.value.toUpperCase())}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm uppercase tracking-widest"
          />
        )}

        {error && <p className="text-red-400 text-xs">{error}</p>}

        <button
          disabled={loading}
          className="w-full bg-emerald-500 text-black font-bold py-3 rounded-xl hover:bg-emerald-400 transition"
        >
          {loading
            ? "Procesando..."
            : role === "trainer" && plan !== "free"
              ? "Ir a pagar con Mercado Pago"
              : "Crear cuenta"}
        </button>

        <p className="text-center text-xs text-zinc-400">
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="text-emerald-400 hover:underline">
            Iniciá sesión
          </Link>
        </p>
      </form>
    </div>
  );
}
