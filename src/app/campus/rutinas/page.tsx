"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Trash2 } from "lucide-react";

interface StudentOption {
  student_id: string;
  profiles: { full_name: string };
}

interface ExerciseDraft {
  name: string;
  sets: number;
  reps: string;
  rest_seconds: number;
  video_url: string;
}

interface Routine {
  id: string;
  title: string;
  category: string;
  description: string | null;
  student_id: string | null;
  exercises: ExerciseDraft[];
}

export default function RutinasPage() {
  const supabase = createClient();

  const [students, setStudents] = useState<StudentOption[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Fuerza");
  const [description, setDescription] = useState("");
  const [targetStudent, setTargetStudent] = useState<string>("generic");
  const [exercises, setExercises] = useState<ExerciseDraft[]>([
    { name: "", sets: 4, reps: "10", rest_seconds: 60, video_url: "" },
  ]);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: enrolled } = await supabase
      .from("enrollments")
      .select("student_id, profiles:student_id(full_name)")
      .eq("trainer_id", user.id)
      .eq("status", "active");

    if (enrolled) setStudents(enrolled as unknown as StudentOption[]);

    const { data: list } = await supabase
      .from("routines")
      .select(
        "id, title, category, description, student_id, exercises(name, sets, reps, rest_seconds, video_url)",
      )
      .eq("trainer_id", user.id)
      .order("created_at", { ascending: false });

    if (list) setRoutines(list as unknown as Routine[]);
  }

  useEffect(() => {
    loadData();
  }, []);

  function addExerciseRow() {
    setExercises([
      ...exercises,
      { name: "", sets: 3, reps: "12", rest_seconds: 60, video_url: "" },
    ]);
  }

  function updateExercise(
    index: number,
    field: keyof ExerciseDraft,
    value: string | number,
  ) {
    const copy = [...exercises];
    copy[index] = { ...copy[index], [field]: value };
    setExercises(copy);
  }

  function removeExercise(index: number) {
    setExercises(exercises.filter((_, i) => i !== index));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: routine, error } = await supabase
      .from("routines")
      .insert({
        trainer_id: user.id,
        student_id: targetStudent === "generic" ? null : targetStudent,
        title,
        category,
        description,
      })
      .select("id")
      .single();

    if (!error && routine) {
      const validExercises = exercises
        .filter((ex) => ex.name.trim() !== "")
        .map((ex, idx) => ({
          routine_id: routine.id,
          name: ex.name,
          sets: Number(ex.sets),
          reps: ex.reps,
          rest_seconds: Number(ex.rest_seconds),
          video_url: ex.video_url || null,
          order_index: idx,
        }));

      if (validExercises.length > 0) {
        await supabase.from("exercises").insert(validExercises);
      }

      setTitle("");
      setDescription("");
      setTargetStudent("generic");
      setExercises([
        { name: "", sets: 4, reps: "10", rest_seconds: 60, video_url: "" },
      ]);
      loadData();
    }

    setSaving(false);
  }

  async function deleteRoutine(id: string) {
    await supabase.from("routines").delete().eq("id", id);
    loadData();
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10">
      <h1 className="text-3xl font-bold">Rutinas</h1>

      <form
        onSubmit={handleCreate}
        className="bg-[#111113] border border-zinc-800 p-6 rounded-2xl space-y-5"
      >
        <h2 className="text-xl font-bold text-emerald-400">
          Crear nueva rutina
        </h2>

        <div className="grid md:grid-cols-3 gap-4">
          <input
            required
            placeholder="Título (ej: Tren Superior A)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm"
          >
            <option value="Fuerza">Fuerza</option>
            <option value="Hipertrofia">Hipertrofia</option>
            <option value="Cardio">Cardio / HIIT</option>
            <option value="Movilidad">Movilidad</option>
          </select>
          <select
            value={targetStudent}
            onChange={(e) => setTargetStudent(e.target.value)}
            className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm"
          >
            <option value="generic">Genérica (todos mis alumnos)</option>
            {students.map((s) => (
              <option key={s.student_id} value={s.student_id}>
                Específica: {s.profiles.full_name}
              </option>
            ))}
          </select>
        </div>

        <textarea
          placeholder="Indicaciones generales..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm"
        />

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-300">Ejercicios</h3>
            <button
              type="button"
              onClick={addExerciseRow}
              className="flex items-center gap-1.5 text-xs text-emerald-400 hover:underline"
            >
              <Plus size={14} /> Agregar ejercicio
            </button>
          </div>

          {exercises.map((ex, i) => (
            <div
              key={i}
              className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-zinc-900/60 p-3 rounded-xl border border-zinc-800"
            >
              <input
                required
                placeholder="Ejercicio"
                value={ex.name}
                onChange={(e) => updateExercise(i, "name", e.target.value)}
                className="md:col-span-3 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs"
              />
              <input
                type="number"
                placeholder="Series"
                value={ex.sets}
                onChange={(e) => updateExercise(i, "sets", e.target.value)}
                className="md:col-span-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs"
              />
              <input
                placeholder="Reps (ej: 10-12)"
                value={ex.reps}
                onChange={(e) => updateExercise(i, "reps", e.target.value)}
                className="md:col-span-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs"
              />
              <input
                type="number"
                placeholder="Desc. (seg)"
                value={ex.rest_seconds}
                onChange={(e) =>
                  updateExercise(i, "rest_seconds", e.target.value)
                }
                className="md:col-span-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs"
              />
              <input
                placeholder="URL video (YouTube/Vimeo)"
                value={ex.video_url}
                onChange={(e) => updateExercise(i, "video_url", e.target.value)}
                className="md:col-span-3 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => removeExercise(i)}
                className="md:col-span-1 flex justify-center text-zinc-500 hover:text-red-400"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <button
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black font-bold hover:bg-emerald-400 transition"
        >
          {saving ? "Guardando..." : "Guardar rutina"}
        </button>
      </form>

      <div className="space-y-4">
        <h2 className="text-xl font-bold">Rutinas creadas</h2>
        {routines.length === 0 && (
          <p className="text-zinc-500 text-sm">
            Todavía no creaste ninguna rutina.
          </p>
        )}
        <div className="grid md:grid-cols-2 gap-4">
          {routines.map((r) => (
            <div
              key={r.id}
              className="bg-[#111113] border border-zinc-800 p-5 rounded-2xl"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg">{r.title}</h3>
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                    {r.student_id ? "Específica" : "Genérica"} · {r.category}
                  </span>
                </div>
                <button
                  onClick={() => deleteRoutine(r.id)}
                  className="text-zinc-500 hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {r.description && (
                <p className="text-xs text-zinc-400 mb-3">{r.description}</p>
              )}
              <ul className="space-y-1 text-xs text-zinc-300">
                {r.exercises.map((ex, idx) => (
                  <li key={idx}>
                    • {ex.name} — {ex.sets}x{ex.reps} ({ex.rest_seconds}s)
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
