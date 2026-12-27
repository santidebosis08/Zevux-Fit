"use client";

import { useState, useTransition } from "react";
import { regenerateClassCodeAction } from "./actions";

export function ClassCodeCard({ initialCode }: { initialCode: string | null }) {
  const [code, setCode] = useState(initialCode);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleCopy() {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleRegenerate() {
    setError(null);
    startTransition(async () => {
      const result = await regenerateClassCodeAction();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setCode(result.classCode);
    });
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-100">
            Código de clase
          </h2>
          <p className="text-sm text-zinc-400">
            Compartilo con tus alumnos para que se inscriban.
          </p>
        </div>
        <span className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-mono text-sm text-emerald-400">
          {code ?? "Sin código"}
        </span>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!code || isPending}
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm text-zinc-100 transition hover:bg-zinc-800 disabled:opacity-50"
        >
          {copied ? "Copiado" : "Copiar código"}
        </button>

        <button
          type="button"
          onClick={handleRegenerate}
          disabled={isPending}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {isPending ? "Regenerando..." : "Regenerar código"}
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
