"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  Map,
  TrendingUp,
  FileDown,
  BarChart3,
  Brain,
  Droplets,
  Thermometer,
  Users,
  Shield,
  ArrowRight,
} from "lucide-react";
import ParticlesBackground from "@/components/ParticlesBackground";
import AnimatedCounter from "@/components/AnimatedCounter";
import { useTheme } from "@/contexts/ThemeContext";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <div className={isLight ? "bg-slate-50 text-slate-900" : "bg-slate-950 text-slate-100"}>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-4 overflow-hidden">
        <ParticlesBackground />
        <div
          className={
            "pointer-events-none absolute inset-0" +
            (isLight
              ? " bg-gradient-to-b from-sky-50 via-emerald-50/80 to-slate-50"
              : " bg-gradient-to-b from-slate-900/60 via-slate-950 to-slate-950")
          }
        />
        <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-10 md:flex-row md:items-stretch">
          <motion.div
            className="flex-1 text-center md:text-left"
            initial="hidden"
            animate="show"
            variants={container}
          >
            <motion.h1
              variants={item}
              className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight"
            >
              <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 bg-clip-text text-transparent">
                Dengue Risk Intelligence
              </span>
              <br />
              <span className={isLight ? "text-slate-900" : "text-slate-100"}>
                for Coimbatore City
              </span>
            </motion.h1>
            <motion.p
              variants={item}
              className={
                "mt-6 text-base sm:text-lg max-w-xl" +
                (isLight ? " text-slate-600" : " text-slate-400")
              }
            >
              Professional-grade dashboard powered by your Random Forest model: weekly dengue risk
              scores, hotspot detection and forward-looking forecasts in one place.
            </motion.p>
            <motion.div
              variants={item}
              className="mt-8 flex flex-col sm:flex-row gap-4 sm:items-center"
            >
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-500/40 hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-400/40 transition"
              >
                Open Live Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/forecast"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border px-7 py-3 text-sm font-semibold transition hover:bg-slate-100 hover:text-slate-900 border-emerald-200 text-emerald-700"
              >
                View Future Forecast
              </Link>
            </motion.div>
            <motion.div
              variants={item}
              className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3"
            >
              <div className="glass p-5 rounded-2xl text-left">
                <p className="text-xs uppercase tracking-wide text-slate-400">Zones analysed</p>
                <p className="mt-1 text-3xl font-semibold text-emerald-500">
                  <AnimatedCounter value={60} />
                </p>
                <p className="mt-1 text-xs text-slate-400">Across Coimbatore region polygons</p>
              </div>
              <div className="glass p-5 rounded-2xl text-left">
                <p className="text-xs uppercase tracking-wide text-slate-400">Model accuracy</p>
                <p className="mt-1 text-3xl font-semibold text-teal-500">
                  <AnimatedCounter value={93} suffix="%" />
                </p>
                <p className="mt-1 text-xs text-slate-400">Random Forest on synthetic dataset</p>
              </div>
              <div className="glass p-5 rounded-2xl text-left">
                <p className="text-xs uppercase tracking-wide text-slate-400">High‑risk weeks</p>
                <p className="mt-1 text-3xl font-semibold text-orange-500">
                  <AnimatedCounter value={24} />
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Flagged for proactive mosquito control
                </p>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1"
          >
            <div className="relative h-[320px] w-full rounded-3xl border border-emerald-100/70 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 shadow-xl overflow-hidden">
              <div className="absolute inset-0 opacity-60 bg-[radial-gradient(circle_at_0_0,#22c55e40,transparent_55%),radial-gradient(circle_at_100%_100%,#0ea5e940,transparent_55%)]" />
              <div className="relative z-10 h-full w-full p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <Activity className="h-4 w-4 text-emerald-400" />
                    <span>Live risk snapshot</span>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-medium text-emerald-300">
                    Powered by RF model
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 text-xs text-slate-200">
                  <div className="rounded-2xl bg-slate-900/70 p-3">
                    <p className="text-[11px] text-slate-400">High‑risk zones</p>
                    <p className="mt-1 text-xl font-semibold text-red-400">8</p>
                    <p className="mt-1 text-[11px] text-slate-500">Immediate attention</p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/70 p-3">
                    <p className="text-[11px] text-slate-400">Medium‑risk</p>
                    <p className="mt-1 text-xl font-semibold text-amber-300">21</p>
                    <p className="mt-1 text-[11px] text-slate-500">Monitoring</p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/70 p-3">
                    <p className="text-[11px] text-slate-400">Low‑risk</p>
                    <p className="mt-1 text-xl font-semibold text-emerald-300">31</p>
                    <p className="mt-1 text-[11px] text-slate-500">Stable</p>
                  </div>
                </div>
                <div className="mt-4 flex-1 rounded-2xl bg-slate-900/70 border border-white/5 flex items-center justify-center text-[11px] text-slate-400">
                  <span>Preview of dashboard map & charts</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className={
          "py-20 px-4 border-t" +
          (isLight ? " border-slate-100 bg-white" : " border-slate-800 bg-slate-900/60")
        }
      >
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-white text-center mb-4"
          >
            Why This Matters
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-slate-400 text-center max-w-2xl mx-auto mb-16"
          >
            Dengue is a major public health concern in urban regions. Early prediction moves
            interventions from reactive hospital care to proactive mosquito control.
          </motion.p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Droplets,
                title: "Urban dengue challenge",
                desc: "Stagnant water, humidity, and population density in cities like Coimbatore create ideal conditions for Aedes mosquitoes.",
                color: "teal",
              },
              {
                icon: Brain,
                title: "How ML helps",
                desc: "Machine learning models learn from environmental and historical data to predict where risk will rise before outbreaks occur.",
                color: "emerald",
              },
              {
                icon: Shield,
                title: "Random Forest model",
                desc: "We use a Random Forest classifier for robust, interpretable risk levels (Low / Medium / High) from multiple features.",
                color: "orange",
              },
            ].map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass p-8 rounded-2xl hover:border-white/20 transition"
              >
                <div
                  className={`inline-flex p-3 rounded-xl bg-${color}-500/20 text-${color}-400 mb-4`}
                  style={{
                    backgroundColor: color === "emerald" ? "rgba(16,185,129,0.2)" : color === "teal" ? "rgba(14,165,233,0.2)" : "rgba(245,158,11,0.2)",
                    color: color === "emerald" ? "#10B981" : color === "teal" ? "#0EA5E9" : "#F59E0B",
                  }}
                >
                  <Icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
                <p className="text-slate-400">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-white text-center mb-4"
          >
            Platform Features
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-slate-400 text-center max-w-2xl mx-auto mb-16"
          >
            Everything you need for dengue risk intelligence in one dashboard.
          </motion.p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Activity, title: "Risk Prediction Engine", desc: "Real-time risk scoring per zone using trained ML model." },
              { icon: Map, title: "Interactive Geo Map", desc: "Choropleth map of Coimbatore with color-coded risk levels." },
              { icon: TrendingUp, title: "Future Forecasting", desc: "Predict risk from projected environmental data." },
              { icon: FileDown, title: "Downloadable Reports", desc: "Export historical and forecast data as CSV." },
              { icon: BarChart3, title: "Real-time Data Viz", desc: "Charts and tables for trends and comparisons." },
            ].map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="glass p-6 rounded-2xl flex gap-4 items-start hover:border-emerald-500/30 transition"
              >
                <Icon className="h-10 w-10 text-emerald-400 shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-white">{title}</h3>
                  <p className="text-slate-400 text-sm mt-1">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto glass p-12 rounded-3xl text-center border-emerald-500/20"
        >
          <h2 className="text-2xl font-bold text-white mb-2">Ready to explore?</h2>
          <p className="text-slate-400 mb-6">View live risk analytics and forecasts for Coimbatore.</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-medium transition"
          >
            Open Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
