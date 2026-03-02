"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { MapPin, Shield, AlertTriangle, AlertCircle } from "lucide-react";
import AnimatedCounter from "@/components/AnimatedCounter";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import ChoroplethMap from "@/components/ChoroplethMap";
import DataTable from "@/components/DataTable";
import { useHistorical } from "@/hooks/useDengueData";
import { useGeoJson } from "@/hooks/useDengueData";

const RISK_COLORS = ["#10B981", "#F59E0B", "#EF4444"];

export default function DashboardPage() {
  const { data, loading, error, refetch } = useHistorical();
  const { data: geojson } = useGeoJson(data);

  const kpis = useMemo(() => {
    if (!data) return { total: 0, low: 0, medium: 0, high: 0 };
    const total = data.length;
    const low = data.filter((r) => r.predicted_risk === 0).length;
    const medium = data.filter((r) => r.predicted_risk === 1).length;
    const high = data.filter((r) => r.predicted_risk === 2).length;
    return { total, low, medium, high };
  }, [data]);

  const pieData = useMemo(() => {
    if (!data) return [];
    const counts = { Low: 0, Medium: 0, High: 0 };
    data.forEach((r) => counts[r.predicted_risk_label]++);
    return [
      { name: "Low", value: counts.Low, color: RISK_COLORS[0] },
      { name: "Medium", value: counts.Medium, color: RISK_COLORS[1] },
      { name: "High", value: counts.High, color: RISK_COLORS[2] },
    ].filter((d) => d.value > 0);
  }, [data]);

  const barData = useMemo(() => {
    if (!data) return [];
    return data
      .map((r) => ({ name: r.region, risk: r.predicted_risk, label: r.predicted_risk_label }))
      .sort((a, b) => b.risk - a.risk)
      .slice(0, 10);
  }, [data]);

  const lineData = useMemo(() => {
    if (!data) return [];
    return data.slice(0, 10).map((r, i) => ({
      index: i + 1,
      zone: r.region,
      risk: r.predicted_risk,
      rainfall: r.rainfall_mm,
      humidity: r.humidity,
    }));
  }, [data]);

  if (loading && !data) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <ErrorState message={error} onRetry={refetch} />
      </div>
    );
  }

  const cards = [
    { label: "Total Zones", value: kpis.total, icon: MapPin, color: "text-teal-400" },
    { label: "Low Risk", value: kpis.low, icon: Shield, color: "text-emerald-400" },
    { label: "Medium Risk", value: kpis.medium, icon: AlertTriangle, color: "text-amber-400" },
    { label: "High Risk", value: kpis.high, icon: AlertCircle, color: "text-red-400" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-900/95">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-white mb-2"
        >
          Risk Intelligence Dashboard
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="text-slate-400 mb-8"
        >
          Coimbatore – Historical risk by zone
        </motion.p>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {cards.map(({ label, value, icon: Icon, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="glass p-6 rounded-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">{label}</p>
                  <p className={`text-2xl font-bold mt-1 ${color}`}>
                    <AnimatedCounter value={value} />
                  </p>
                </div>
                <Icon className={`h-10 w-10 opacity-60 ${color}`} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass p-6 rounded-2xl"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Risk Distribution</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(30,41,59,0.95)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                    }}
                    labelStyle={{ color: "#e2e8f0" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="glass p-6 rounded-2xl"
          >
            <h3 className="text-lg font-semibold text-white mb-4">Average Risk by Region (Top 10)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} layout="vertical" margin={{ left: 80 }}>
                  <XAxis type="number" domain={[0, 2]} stroke="#94a3b8" />
                  <YAxis type="category" dataKey="name" width={75} stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(30,41,59,0.95)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar dataKey="risk" fill="#0EA5E9" radius={[0, 4, 4, 0]} name="Risk level" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass p-6 rounded-2xl mb-8"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Trend (sample zones)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <XAxis dataKey="zone" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(30,41,59,0.95)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="risk" stroke="#EF4444" name="Risk" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="rainfall" stroke="#0EA5E9" name="Rainfall (mm)" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="humidity" stroke="#10B981" name="Humidity" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Map */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mb-8"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Coimbatore – Risk Choropleth</h3>
          <ChoroplethMap geojson={geojson ?? null} highRiskGlow={false} />
        </motion.section>

        {/* Table */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <DataTable data={data ?? []} title="Zone Data" downloadEndpoint="historical" />
        </motion.section>
      </div>
    </div>
  );
}
