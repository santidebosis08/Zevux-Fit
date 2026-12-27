"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PlayCircle, CheckCircle2 } from "lucide-react";
import VideoModal from "@/components/VideoModal";

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest_seconds: number;
  video_url: string | null;
}

interface Routine {
  id: string;
  title: string;
  category: string;
  description: string | null;
  student_id: string | null;
  exercises: Exercise[];
}

export default function AlumnoRutinasPage() {
  const supabase = createClient();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [activeVideo, setActiveVideo] = useState<{
    title: string;
    url: string;
  } | null>(null);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState("");

  async function load() {
    const { data } = await supabase
      .from("routines")
      .select(
        "id, title, category, description, student_id, exercises(id, name, sets, reps, rest_seconds, video_url)",
      )
      .order("created_at", { ascending: false });

    if (data) setRoutines(data as unknown as Routine[]);
  }

  useEffect(() => {
    load();
  }, []);

  async function markRoutineCompleted(routineId: string) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("progress_logs").insert({
      student_id: user.id,
      completed_routine_id: routineId,
      notes: "Rutina completada",
    });

    if (!error) {
      setMessage("¡Entrenamiento registrado en tu progreso!");
      setTimeout(() => setMessage(""), 3000);
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mis Rutinas</h1>
        <p className="text-zinc-400 text-sm">
          Seguí tus ejercicios asignados y mirá los videos de técnica.
        </p>
      </div>

      {message && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 px-4 py-3 rounded-xl text-sm">
          {message}
        </div>
      )}

      {routines.length === 0 ? (
        <div className="bg-[#111113] border border-zinc-800 p-8 rounded-2xl text-center text-zinc-400 text-sm">
          Todavía no tenés rutinas asignadas por tu entrenador.
        </div>
      ) : (
        <div className="space-y-6">
          {routines.map((r) => (
            <div
              key={r.id}
              className="bg-[#111113] border border-zinc-800 p-6 rounded-2xl space-y-4"
            >
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="text-xl font-bold">{r.title}</h2>
                  <p className="text-xs text-emerald-400">
                    {r.student_id ? "Asignada para vos" : "Rutina general"} ·{" "}
                    {r.category}
                  </p>
                </div>
                <button
                  onClick={() => markRoutineCompleted(r.id)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-black text-xs font-bold hover:bg-emerald-400 transition"
                >
                  <CheckCircle2 size={15} /> Finalizar rutina
                </button>
              </div>

              {r.description && (
                <p className="text-sm text-zinc-400">{r.description}</p>
              )}

              <div className="divide-y divide-zinc-800">
                {r.exercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!completed[ex.id]}
                        onChange={() =>
                          setCompleted((prev) => ({
                            ...prev,
                            [ex.id]: !prev[ex.id],
                          }))
                        }
                        className="accent-emerald-500 w-4 h-4"
                      />
                      <span
                        className={
                          completed[ex.id] ? "line-through text-zinc-500" : ""
                        }
                      >
                        <span className="font-medium text-sm">{ex.name}</span>
                        <span className="block text-xs text-zinc-400">
                          {ex.sets} series × {ex.reps} reps · Descanso{" "}
                          {ex.rest_seconds}s
                        </span>
                      </span>
                    </label>

                    {ex.video_url && (
                      <button
                        onClick={() =>
                          setActiveVideo({ title: ex.name, url: ex.video_url! })
                        }
                        className="flex items-center gap-1.5 text-xs text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-lg hover:bg-emerald-500/10 transition"
                      >
                        <PlayCircle size={15} /> Ver video
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeVideo && (
        <VideoModal
          title={activeVideo.title}
          videoUrl={activeVideo.url}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </div>
  );
}
