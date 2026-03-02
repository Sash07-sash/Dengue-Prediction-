"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import type { GeoJsonResponse } from "@/lib/api";

const MapInner = dynamic(() => import("./ChoroplethMapInner"), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400">
      Loading map...
    </div>
  ),
});

const RISK_COLORS: Record<number, string> = {
  0: "#10B981",
  1: "#F59E0B",
  2: "#EF4444",
};

export default function ChoroplethMap({
  geojson,
  highRiskGlow = false,
}: {
  geojson: GeoJsonResponse | null;
  highRiskGlow?: boolean;
}) {
  const features = useMemo(() => geojson?.features ?? [], [geojson]);

  if (!geojson) {
    return (
      <div className="h-[500px] rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400">
        No map data
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-white/10 shadow-glass-dark">
      <MapInner features={features} riskColors={RISK_COLORS} highRiskGlow={highRiskGlow} />
      <div className="flex flex-wrap gap-4 justify-center py-3 px-4 bg-slate-800/80 border-t border-white/10">
        <span className="flex items-center gap-2 text-sm text-slate-400">
          <span className="w-4 h-4 rounded bg-risk-low" /> Low
        </span>
        <span className="flex items-center gap-2 text-sm text-slate-400">
          <span className="w-4 h-4 rounded bg-risk-medium" /> Medium
        </span>
        <span className="flex items-center gap-2 text-sm text-slate-400">
          <span className="w-4 h-4 rounded bg-risk-high" /> High
        </span>
      </div>
    </div>
  );
}
