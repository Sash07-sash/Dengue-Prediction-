"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Info, TrendingUp } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import ChoroplethMap from "@/components/ChoroplethMap";
import DataTable from "@/components/DataTable";
import { useFuture } from "@/hooks/useDengueData";
import { useGeoJson } from "@/hooks/useDengueData";

export default function ForecastPage() {
  const { data, loading, error, refetch } = useFuture();
  const { data: geojson } = useGeoJson(data);

  const highRiskZones = useMemo(() => (data ?? []).filter((r) => r.predicted_risk === 2), [data]);
  const confidenceScore = 0.89;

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-900/95">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-4 mb-6"
        >
          <TrendingUp className="h-9 w-9 text-teal-400" />
          <div>
            <h1 className="text-3xl font-bold text-white">Future Forecast</h1>
            <p className="text-slate-400">Predicted risk from future environmental data</p>
          </div>
        </motion.div>

        {/* Method & Confidence */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass p-6 rounded-2xl mb-8 flex flex-wrap gap-6 items-start"
        >
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center gap-2 text-slate-300 mb-2">
              <Info className="h-5 w-5 text-teal-400" />
              <span className="font-medium">Prediction method</span>
            </div>
            <p className="text-slate-400 text-sm">
              Forecasts use the same Random Forest model with projected environmental inputs (rainfall, humidity,
              temperature, population density, sanitation). Future values can be from climate models or scenario
              assumptions for planning.
            </p>
          </div>
          <div className="glass px-6 py-4 rounded-xl border border-teal-500/30">
            <p className="text-slate-400 text-sm">Model confidence</p>
            <p className="text-2xl font-bold text-teal-400">{(confidenceScore * 100).toFixed(0)}%</p>
          </div>
        </motion.div>

        {/* High Risk Alerts with glow */}
        {highRiskZones.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-8"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-400" />
              High Risk Alert Zones
            </h3>
            <div className="flex flex-wrap gap-4">
              {highRiskZones.map((zone) => (
                <motion.div
                  key={zone.region}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="px-6 py-4 rounded-2xl bg-red-500/10 border border-red-500/30 risk-glow-high shadow-glow-red"
                >
                  <p className="font-semibold text-red-300">{zone.region}</p>
                  <p className="text-sm text-slate-400 mt-1">
                    Rainfall: {zone.rainfall_mm} mm · Humidity: {zone.humidity}%
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Map with high-risk glow */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Forecast Risk Map – Coimbatore</h3>
          <ChoroplethMap geojson={geojson ?? null} highRiskGlow={true} />
        </motion.section>

        {/* Table */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <DataTable
            data={data ?? []}
            title="Forecast Zone Data"
            downloadEndpoint="future"
          />
        </motion.section>
      </div>
    </div>
  );
}
