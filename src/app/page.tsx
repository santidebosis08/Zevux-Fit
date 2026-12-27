import Link from "next/link";
import {
  Dumbbell,
  CheckCircle2,
  Users,
  BarChart3,
  ShieldCheck,
} from "lucide-react";

const plans = [
  {
    id: "free",
    name: "Starter",
    price: "Gratis",
    limit: "0 a 5 alumnos",
    features: [
      "Código único de clase",
      "Rutinas genéricas y específicas",
      "Control manual de cuotas",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$15.000",
    limit: "6 a 50 alumnos",
    popular: true,
    features: [
      "Todo lo de Starter",
      "Estadísticas y gráficos totales",
      "Videos de ejercicios ilimitados",
      "Soporte prioritario",
    ],
  },
  {
    id: "elite",
    name: "Elite",
    price: "$30.000",
    limit: "51 a 100 alumnos",
    features: [
      "Todo lo de Pro",
      "Capacidad hasta 100 alumnos",
      "Panel de control avanzado",
      "Exportación de reportes",
    ],
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <nav className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2 font-bold text-xl">
          <Dumbbell className="text-emerald-500" />
          <span>
            Fit<span className="text-emerald-500">Campus</span>
          </span>
        </div>
        <div className="flex gap-3">
          <Link
            href="/login"
            className="px-4 py-2 rounded-lg text-sm border border-zinc-700 hover:border-emerald-500 transition"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-500 text-black hover:bg-emerald-400 transition"
          >
            Registrarse
          </Link>
        </div>
      </nav>

      <header className="max-w-5xl mx-auto text-center px-6 py-24">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
          Tu campus privado de{" "}
          <span className="text-emerald-500">entrenamiento</span>
        </h1>
        <p className="text-zinc-400 text-lg max-w-2xl mx-auto mb-10">
          Entregá rutinas con videos, seguí el progreso de tus alumnos, controlá
          sus pagos mensuales y gestioná el acceso con un código único.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/register?role=trainer"
            className="px-6 py-3 rounded-xl bg-emerald-500 text-black font-bold hover:bg-emerald-400 transition"
          >
            Soy Personal Trainer
          </Link>
          <Link
            href="/register?role=student"
            className="px-6 py-3 rounded-xl border border-zinc-700 hover:border-emerald-500 transition font-semibold"
          >
            Tengo un código de alumno
          </Link>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-6">
        {[
          {
            icon: Users,
            title: "Acceso por código único",
            desc: "Compartí tu código. Si das de baja a un alumno, no podrá volver a entrar hasta que lo habilites.",
          },
          {
            icon: BarChart3,
            title: "Estadísticas y progreso",
            desc: "Visualizá el rendimiento total de tu clase y el avance individual de cada alumno.",
          },
          {
            icon: ShieldCheck,
            title: "Control manual de pagos",
            desc: "Llevá el registro de quién pagó y quién adeuda. Los alumnos no pagan comisiones en la app.",
          },
        ].map((f, i) => (
          <div
            key={i}
            className="bg-[#111113] border border-zinc-800 p-6 rounded-2xl"
          >
            <f.icon className="text-emerald-500 mb-4" size={28} />
            <h3 className="font-bold text-lg mb-2">{f.title}</h3>
            <p className="text-zinc-400 text-sm">{f.desc}</p>
          </div>
        ))}
      </section>

      <section id="planes" className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          Planes para Personal Trainers
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((p) => (
            <div
              key={p.id}
              className={`bg-[#111113] p-8 rounded-2xl border ${p.popular ? "border-emerald-500" : "border-zinc-800"}`}
            >
              <h3 className="text-xl font-bold">{p.name}</h3>
              <p className="text-emerald-400 text-sm mb-4">{p.limit}</p>
              <div className="text-4xl font-extrabold mb-6">
                {p.price}{" "}
                {p.id !== "free" && (
                  <span className="text-sm text-zinc-400 font-normal">
                    / mes ARS
                  </span>
                )}
              </div>
              <ul className="space-y-3 mb-8 text-sm text-zinc-300">
                {p.features.map((feat, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500" />{" "}
                    {feat}
                  </li>
                ))}
              </ul>
              <Link
                href={`/register?role=trainer&plan=${p.id}`}
                className="block text-center w-full py-3 rounded-xl font-bold bg-emerald-500 text-black hover:bg-emerald-400 transition"
              >
                Elegir {p.name}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
