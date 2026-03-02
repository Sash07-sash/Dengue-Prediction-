"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";

type Feature = {
  type: "Feature";
  properties: { name: string; risk?: number; risk_label?: string; [key: string]: unknown };
  geometry: { type: string; coordinates: number[][][] | number[][][][] };
};

export default function ChoroplethMapInner({
  features,
  riskColors,
  highRiskGlow,
}: {
  features: Feature[];
  riskColors: Record<number, string>;
  highRiskGlow: boolean;
}) {
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.GeoJSON | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || features.length === 0) return;

    const map = L.map(containerRef.current, {
      center: [11.0168, 76.9558],
      zoom: 12,
      zoomControl: true,
    });
    L.control.zoom({ position: "topright" }).addTo(map);
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap, CartoDB",
    }).addTo(map);

    const geoJsonLayer = L.geoJSON(
      { type: "FeatureCollection", features } as GeoJSON.GeoJsonObject,
      {
        style: (feature) => {
          const risk = (feature?.properties as { risk?: number })?.risk ?? 0;
          const color = riskColors[risk] ?? riskColors[0];
          const isHigh = risk === 2 && highRiskGlow;
          return {
            fillColor: color,
            fillOpacity: 0.7,
            color: "rgba(255,255,255,0.4)",
            weight: 1.5,
            className: isHigh ? "risk-glow-high" : undefined,
          };
        },
        onEachFeature: (feature, layer) => {
          const props = feature.properties as { name?: string; risk_label?: string; risk?: number };
          const name = props.name ?? "Unknown";
          const label = props.risk_label ?? "Low";
          const risk = props.risk ?? 0;
          const popup = `
            <div class="p-2 min-w-[140px]">
              <p class="font-semibold text-slate-100">${name}</p>
              <p class="text-sm mt-1">Risk: <span class="font-medium">${label}</span></p>
              <p class="text-xs text-slate-400 mt-1">Level: ${risk}</p>
            </div>
          `;
          layer.bindPopup(popup);
        },
      }
    ).addTo(map);

    mapRef.current = map;
    layerRef.current = geoJsonLayer;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, [features, riskColors, highRiskGlow]);

  return <div ref={containerRef} className="h-[500px] w-full rounded-t-2xl" />;
}
