"use client";

import Link from "next/link";
import { Activity, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-slate-900/50 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold">
            <Activity className="h-5 w-5" />
            <span>AI-Powered Dengue Risk Prediction – Coimbatore</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <MapPin className="h-4 w-4" />
            Public Health Intelligence System
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
          <Link href="/" className="hover:text-emerald-400 transition">Home</Link>
          <Link href="/dashboard" className="hover:text-emerald-400 transition">Dashboard</Link>
          <Link href="/forecast" className="hover:text-emerald-400 transition">Forecast</Link>
          <Link href="/model" className="hover:text-emerald-400 transition">Model Info</Link>
        </div>
        <p className="mt-4 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} Dengue AI Analytics. Built for hackathon & portfolio. Data for demonstration.
        </p>
      </div>
    </footer>
  );
}
