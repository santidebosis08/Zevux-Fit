"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface ProgressLog {
  id: string;
  weight_kg: number | null;
  body_fat: number | null;
  notes: string | null;
  logged_at: string;
}

export default function AlumnoProgresoPage() {
  const supabase = createClient();
  const [logs, setLogs] = useState<ProgressLog[]>([]);
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [notes, setNotes] = useState("");

  async function load() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("progress_logs")
      .select("id, weight_kg, body_fat, notes, logged_at")
      .eq("student_id", user.id)
      .order("logged_at", { ascending: true });

    if (data) setLogs(data as ProgressLog[]);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("progress_logs").insert({
      student_id: user.id,
      weight_kg: weight ? Number(weight) : null,
      body_fat: bodyFat ? Number(bodyFat) : null,
      notes: notes || null,
    });

    setWeight("");
    setBodyFat("");
    setNotes("");
    load();
  }

  const chartData = logs
    .filter((l) => l.weight_kg !== null)
    .map((l) => ({
      fecha: new Date(l.logged_at).toLocaleDateString("es-AR", {
        day: "2-digit",
        month: "2-digit",
      }),
      peso: Number(l.weight_kg),
    }));

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Mi Progreso</h1>
        <p className="text-zinc-400 text-sm">
          Registrá tu peso, % de grasa y seguí tu evolución.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-[#111113] border border-zinc-800 p-6 rounded-2xl grid md:grid-cols-4 gap-4 items-end"
      >
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Peso (kg)</label>
          <input
            type="number"
            step="0.1"
            required
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">
            % Grasa (opcional)
          </label>
          <input
            type="number"
            step="0.1"
            value={bodyFat}
            onChange={(e) => setBodyFat(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Notas</label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej: Control semanal"
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <button className="bg-emerald-500 text-black font-bold py-2.5 rounded-xl hover:bg-emerald-400 transition text-sm">
          Registrar
        </button>
      </form>

      <div className="bg-[#111113] border border-zinc-800 p-6 rounded-2xl">
        <h2 className="font-bold mb-4">Evolución de peso (kg)</h2>
        {chartData.length === 0 ? (
          <p className="text-zinc-500 text-sm">
            Cargá tu primer registro para ver el gráfico.
          </p>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="fecha" stroke="#a1a1aa" fontSize={12} />
                <YAxis
                  stroke="#a1a1aa"
                  fontSize={12}
                  domain={["auto", "auto"]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111113",
                    borderColor: "#27272a",
                    borderRadius: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="peso"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
