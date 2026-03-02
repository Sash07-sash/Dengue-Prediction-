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
  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 overflow-hidden">
        <ParticlesBackground />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 via-slate-900/80 to-slate-900" />
        <motion.div
          className="relative z-10 max-w-4xl mx-auto text-center"
          initial="hidden"
          animate="show"
          variants={container}
        >
          <motion.h1
            variants={item}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight"
          >
            <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-400 bg-clip-text text-transparent">
              AI-Based Dengue Risk
            </span>
            <br />
            <span className="text-slate-100">Intelligence System</span>
          </motion.h1>
          <motion.p
            variants={item}
            className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto"
          >
            Early outbreak detection and risk analytics for Coimbatore. Machine learning–driven
            predictions to support public health decisions.
          </motion.p>
          <motion.div variants={item} className="mt-10">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold shadow-glow transition-all hover:scale-105"
            >
              Explore Live Dashboard
              <ArrowRight className="h-5 w-5" />
            </Link>
          </motion.div>
          <motion.div
            variants={item}
            className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8"
          >
            <div className="glass p-6 rounded-2xl text-center">
              <p className="text-3xl font-bold text-emerald-400">
                <AnimatedCounter value={15} />
              </p>
              <p className="text-slate-400 text-sm mt-1">Zones Analyzed</p>
            </div>
            <div className="glass p-6 rounded-2xl text-center">
              <p className="text-3xl font-bold text-teal-400">
                <AnimatedCounter value={94} suffix="%" />
              </p>
              <p className="text-slate-400 text-sm mt-1">Model Accuracy</p>
            </div>
            <div className="glass p-6 rounded-2xl text-center">
              <p className="text-3xl font-bold text-orange-400">
                <AnimatedCounter value={24} />
              </p>
              <p className="text-slate-400 text-sm mt-1">Risk Alerts (30d)</p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* About */}
      <section id="about" className="py-24 px-4 bg-slate-900/50">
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
            Dengue is a major public health concern in urban regions. Early prediction saves lives.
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
