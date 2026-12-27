import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function TrainerDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("status, payment_status")
    .eq("trainer_id", user.id);

  const active = enrollments?.filter((e) => e.status === "active").length ?? 0;
  const paid =
    enrollments?.filter(
      (e) => e.status === "active" && e.payment_status === "paid",
    ).length ?? 0;
  const pending = active - paid;

  return (
    <div className="min-h-screen bg-[#09090b] p-8 max-w-6xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Hola, {profile?.full_name}</h1>
          <p className="text-zinc-400 text-sm">
            Plan actual:{" "}
            <span className="text-emerald-400 uppercase font-semibold">
              {profile?.plan}
            </span>{" "}
            (máx. {profile?.max_students} alumnos)
          </p>
        </div>
        <div className="bg-[#111113] border border-emerald-500/40 px-4 py-2 rounded-xl">
          <span className="text-xs text-zinc-400 block">
            Código de tu clase
          </span>
          <span className="text-lg font-mono font-bold text-emerald-400 tracking-widest">
            {profile?.class_code}
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        <div className="bg-[#111113] border border-zinc-800 p-6 rounded-2xl">
          <p className="text-zinc-400 text-sm">Alumnos activos</p>
          <p className="text-3xl font-extrabold mt-2">
            {active} / {profile?.max_students}
          </p>
        </div>
        <div className="bg-[#111113] border border-zinc-800 p-6 rounded-2xl">
          <p className="text-zinc-400 text-sm">Cuotas al día</p>
          <p className="text-3xl font-extrabold text-emerald-400 mt-2">
            {paid}
          </p>
        </div>
        <div className="bg-[#111113] border border-zinc-800 p-6 rounded-2xl">
          <p className="text-zinc-400 text-sm">Cuotas pendientes</p>
          <p className="text-3xl font-extrabold text-amber-400 mt-2">
            {pending}
          </p>
        </div>
      </div>

      <div className="flex gap-4">
        <Link
          href="/campus/alumnos"
          className="px-5 py-3 rounded-xl bg-emerald-500 text-black font-bold hover:bg-emerald-400 transition"
        >
          Gestionar Alumnos y Pagos
        </Link>
        <Link
          href="/campus/rutinas"
          className="px-5 py-3 rounded-xl border border-zinc-700 hover:border-emerald-500 transition font-semibold"
        >
          Crear y Asignar Rutinas
        </Link>
      </div>
    </div>
  );
}
