/**
 * Mock data for development when Flask API is not running
 */

import type { DengueRecord, GeoJsonResponse } from "./api";

const REGIONS = [
  "RS Puram", "Gandhipuram", "Saibaba Colony", "Peelamedu", "Sitra",
  "Avinashi Road", "Trichy Road", "Mettupalayam Road", "Kovaipudur", "Saravanampatti",
  "Vadavalli", "Thudiyalur", "Singanallur", "Kuniyamuthur", "Ukadam",
];

function randomInRange(min: number, max: number) {
  return Math.round((min + Math.random() * (max - min)) * 10) / 10;
}

export function generateMockHistorical(): DengueRecord[] {
  return REGIONS.map((region, i) => {
    const rainfall = randomInRange(20, 180);
    const humidity = randomInRange(60, 95);
    const temp = randomInRange(26, 34);
    const pop = randomInRange(2000, 12000);
    const sanitation = randomInRange(40, 95);
    let risk: 0 | 1 | 2 = 0;
    if (rainfall > 120 && humidity > 80 && sanitation < 60) risk = 2;
    else if (rainfall > 80 || humidity > 85) risk = 1;
    const labels: ("Low" | "Medium" | "High")[] = ["Low", "Medium", "High"];
    return {
      region,
      rainfall_mm: rainfall,
      humidity,
      temperature_c: temp,
      population_density: pop,
      sanitation_score: sanitation,
      predicted_risk: risk,
      predicted_risk_label: labels[risk],
    };
  });
}

export function generateMockFuture(): DengueRecord[] {
  return REGIONS.map((region) => {
    const rainfall = randomInRange(30, 200);
    const humidity = randomInRange(65, 98);
    const temp = randomInRange(27, 35);
    const pop = randomInRange(2000, 12000);
    const sanitation = randomInRange(35, 90);
    let risk: 0 | 1 | 2 = 0;
    if (rainfall > 140 && humidity > 88) risk = 2;
    else if (rainfall > 100 || humidity > 85) risk = 1;
    const labels: ("Low" | "Medium" | "High")[] = ["Low", "Medium", "High"];
    return {
      region,
      rainfall_mm: rainfall,
      humidity,
      temperature_c: temp,
      population_density: pop,
      sanitation_score: sanitation,
      predicted_risk: risk,
      predicted_risk_label: labels[risk],
    };
  });
}

export function generateMockGeoJson(records: DengueRecord[]): GeoJsonResponse {
  const riskByRegion: Record<string, { risk: 0 | 1 | 2; label: string }> = {};
  records.forEach((r) => {
    riskByRegion[r.region] = { risk: r.predicted_risk, label: r.predicted_risk_label };
  });

  // Simplified GeoJSON: one feature per region with a simple polygon (placeholder)
  const features = REGIONS.map((name, i) => ({
    type: "Feature" as const,
    properties: {
      name,
      risk: riskByRegion[name]?.risk ?? 0,
      risk_label: (riskByRegion[name]?.label ?? "Low") as "Low" | "Medium" | "High",
    },
    geometry: {
      type: "Polygon" as const,
      coordinates: [
        [
          [77.0 + i * 0.02, 11.0],
          [77.02 + i * 0.02, 11.0],
          [77.02 + i * 0.02, 11.02],
          [77.0 + i * 0.02, 11.02],
          [77.0 + i * 0.02, 11.0],
        ],
      ],
    },
  }));

  return { type: "FeatureCollection", features };
}
