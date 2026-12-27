"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Enrollment {
  id: string;
  status: "active" | "blocked";
  payment_status: "paid" | "pending" | "overdue";
  profiles: { full_name: string; email: string };
}

export default function AlumnosPage() {
  const supabase = createClient();
  const [rows, setRows] = useState<Enrollment[]>([]);

  async function load() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("enrollments")
      .select(
        "id, status, payment_status, profiles:student_id(full_name, email)",
      )
      .eq("trainer_id", user.id);
    if (data) setRows(data as unknown as Enrollment[]);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleStatus(id: string, current: "active" | "blocked") {
    await supabase
      .from("enrollments")
      .update({ status: current === "active" ? "blocked" : "active" })
      .eq("id", id);
    load();
  }

  async function togglePayment(id: string, current: string) {
    await supabase
      .from("enrollments")
      .update({ payment_status: current === "paid" ? "pending" : "paid" })
      .eq("id", id);
    load();
  }

  return (
    <div className="min-h-screen bg-[#09090b] p-8 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Mis Alumnos</h1>
      <div className="bg-[#111113] border border-zinc-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-900 text-zinc-400">
            <tr>
              <th className="p-4">Alumno</th>
              <th className="p-4">Estado</th>
              <th className="p-4">Pago mensual (manual)</th>
              <th className="p-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-zinc-500">
                  Todavía no tenés alumnos inscriptos.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-zinc-800">
                <td className="p-4">
                  <div className="font-semibold">{r.profiles.full_name}</div>
                  <div className="text-xs text-zinc-400">
                    {r.profiles.email}
                  </div>
                </td>
                <td className="p-4">
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold \${r.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}
                  >
                    {r.status === "active" ? "Activo" : "Dado de baja"}
                  </span>
                </td>
                <td className="p-4">
                  <button
                    onClick={() => togglePayment(r.id, r.payment_status)}
                    className={`px-3 py-1 rounded text-xs font-semibold \${r.payment_status === 'paid' ? 'bg-emerald-500 text-black' : 'bg-amber-500/20 text-amber-400'}`}
                  >
                    {r.payment_status === "paid"
                      ? "Pagado"
                      : "Pendiente (marcar pago)"}
                  </button>
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => toggleStatus(r.id, r.status)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-zinc-700 hover:border-emerald-500 transition"
                  >
                    {r.status === "active"
                      ? "Dar de baja"
                      : "Volver a habilitar"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
