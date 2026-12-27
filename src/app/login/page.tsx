"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authError || !data.user) return setError("Credenciales inválidas");

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();
    router.push(profile?.role === "trainer" ? "/campus" : "/alumno");
  }

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-6">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-[#111113] border border-zinc-800 p-8 rounded-2xl space-y-4"
      >
        <h1 className="text-2xl font-bold text-center">
          Ingresar a <span className="text-emerald-500">FitCampus</span>
        </h1>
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
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm"
        />
        {error && <p className="text-red-400 text-xs">{error}</p>}
        <button className="w-full bg-emerald-500 text-black font-bold py-3 rounded-xl hover:bg-emerald-400 transition">
          Entrar
        </button>
        <p className="text-center text-xs text-zinc-400">
          ¿No tenés cuenta?{" "}
          <Link href="/register" className="text-emerald-400 hover:underline">
            Registrate
          </Link>
        </p>
      </form>
    </div>
  );
}
