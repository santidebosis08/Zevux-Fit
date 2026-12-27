"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function JoinClassForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      setError("Ingresá un código de clase válido.");
      return;
    }

    startTransition(async () => {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError("Tenés que iniciar sesión para unirte a una clase.");
        return;
      }

      const { data, error: rpcError } = await supabase.rpc(
        "join_class_by_code",
        { p_class_code: normalizedCode },
      );

      if (rpcError) {
        setError(rpcError.message);
        return;
      }

      const joined = Array.isArray(data) ? data[0] : data;
      setSuccess(
        `Te uniste a la clase (${joined?.class_code ?? normalizedCode}).`,
      );
      setCode("");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-4"
    >
      <div>
        <h2 className="text-base font-semibold text-zinc-100">
          Unirme a una clase
        </h2>
        <p className="text-sm text-zinc-400">
          Pedile el código a tu profesor (ejemplo: FIT-A1B2C3).
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="FIT-XXXXXX"
          disabled={isPending}
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm uppercase tracking-wider text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {isPending ? "Uniéndose..." : "Unirme"}
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {success && <p className="text-sm text-emerald-400">{success}</p>}
    </form>
  );
}
