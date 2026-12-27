"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Dumbbell,
  LayoutDashboard,
  Users,
  ClipboardList,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/campus", label: "Resumen", icon: LayoutDashboard },
  { href: "/campus/alumnos", label: "Alumnos y Pagos", icon: Users },
  { href: "/campus/rutinas", label: "Rutinas", icon: ClipboardList },
];

export default function TrainerSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <aside className="w-64 shrink-0 bg-[#111113] border-r border-zinc-800 min-h-screen flex flex-col justify-between p-5">
      <div>
        <Link
          href="/campus"
          className="flex items-center gap-2 font-bold text-xl mb-8"
        >
          <Dumbbell className="text-emerald-500" />
          <span>
            Fit<span className="text-emerald-500">Campus</span>
          </span>
        </Link>

        <nav className="space-y-1.5">
          {links.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition w-full"
      >
        <LogOut size={18} />
        Cerrar sesión
      </button>
    </aside>
  );
}
