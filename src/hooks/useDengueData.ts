"use client";

import { useState, useEffect, useCallback } from "react";
import { api, type DengueRecord, type GeoJsonResponse } from "@/lib/api";
import {
  generateMockHistorical,
  generateMockFuture,
  generateMockGeoJson,
} from "@/lib/mockData";

export function useHistorical() {
  const [data, setData] = useState<DengueRecord[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getHistorical();
      setData(res);
    } catch {
      setData(generateMockHistorical());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

export function useFuture() {
  const [data, setData] = useState<DengueRecord[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getFuture();
      setData(res);
    } catch {
      setData(generateMockFuture());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

export function useGeoJson(records: DengueRecord[] | null) {
  const [data, setData] = useState<GeoJsonResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await api.getGeoJson();
        if (!cancelled) setData(res);
      } catch {
        if (records && !cancelled) setData(generateMockGeoJson(records));
        else if (!cancelled) setData(generateMockGeoJson(generateMockHistorical()));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [records?.length]);

  if (data) return { data, loading: false };
  if (records) return { data: generateMockGeoJson(records), loading: false };
  return { data: null, loading: true };
}
