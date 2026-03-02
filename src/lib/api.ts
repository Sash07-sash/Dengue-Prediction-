/**
 * API client for Flask backend - Dengue Risk Prediction System
 * Base URL: set in env NEXT_PUBLIC_API_URL or default to same origin
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

export type RiskLevel = 0 | 1 | 2;
export type RiskLabel = "Low" | "Medium" | "High";

export interface DengueRecord {
  region: string;
  rainfall_mm: number;
  humidity: number;
  temperature_c: number;
  population_density: number;
  sanitation_score: number;
  predicted_risk: RiskLevel;
  predicted_risk_label: RiskLabel;
  [key: string]: string | number;
}

export interface GeoJsonFeature {
  type: "Feature";
  properties: {
    name: string;
    risk?: RiskLevel;
    risk_label?: RiskLabel;
    [key: string]: unknown;
  };
  geometry: {
    type: string;
    coordinates: number[][][] | number[][][][];
  };
}

export interface GeoJsonResponse {
  type: "FeatureCollection";
  features: GeoJsonFeature[];
}

async function fetchApi<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getHistorical: () => fetchApi<DengueRecord[]>("/historical"),
  getFuture: () => fetchApi<DengueRecord[]>("/future"),
  getGeoJson: () => fetchApi<GeoJsonResponse>("/geojson"),
  getDownloadHistorical: () => `${API_BASE}/download/historical`,
  getDownloadFuture: () => `${API_BASE}/download/future`,
};
