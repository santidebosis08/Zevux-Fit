"use client";

import Link from "next/link";
import { Dumbbell } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="border-b border-zinc-800 bg-[#09090b]/80 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Dumbbell className="text-emerald-500" />
          <span>
            Fit<span className="text-emerald-500">Campus</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm text-zinc-400">
          <a
            href="#caracteristicas"
            className="hover:text-emerald-400 transition"
          >
            Características
          </a>
          <a href="#planes" className="hover:text-emerald-400 transition">
            Planes
          </a>
        </div>

        <div className="flex items-center gap-3">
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
      </div>
    </nav>
  );
}
