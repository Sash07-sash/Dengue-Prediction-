"use client";

import { useState, useMemo } from "react";
import { Search, Download, ChevronLeft, ChevronRight } from "lucide-react";
import type { DengueRecord } from "@/lib/api";
import { api } from "@/lib/api";

const PAGE_SIZE = 5;
const RISK_OPTIONS = ["All", "Low", "Medium", "High"];

export default function DataTable({
  data,
  title = "Zone Data",
  downloadEndpoint = "historical",
}: {
  data: DengueRecord[];
  title?: string;
  downloadEndpoint?: "historical" | "future";
}) {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [page, setPage] = useState(0);
  const [sortKey, setSortKey] = useState<keyof DengueRecord>("region");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const filtered = useMemo(() => {
    let list = data.filter(
      (r) =>
        r.region.toLowerCase().includes(search.toLowerCase()) &&
        (riskFilter === "All" || r.predicted_risk_label === riskFilter)
    );
    list = [...list].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === "string" && typeof bVal === "string")
        return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      if (typeof aVal === "number" && typeof bVal === "number")
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      return 0;
    });
    return list;
  }, [data, search, riskFilter, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const pageData = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const downloadUrl =
    downloadEndpoint === "historical" ? api.getDownloadHistorical() : api.getDownloadFuture();

  const toggleSort = (key: keyof DengueRecord) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else setSortKey(key);
  };

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search region..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 placeholder-slate-500 text-sm w-48"
            />
          </div>
          <select
            value={riskFilter}
            onChange={(e) => { setRiskFilter(e.target.value); setPage(0); }}
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 text-sm"
          >
            {RISK_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          <a
            href={downloadUrl}
            download
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-sm font-medium"
          >
            <Download className="h-4 w-4" /> CSV
          </a>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-slate-400 text-left">
              {["region", "predicted_risk_label", "rainfall_mm", "humidity", "temperature_c", "sanitation_score"].map((key) => (
                <th
                  key={key}
                  className="px-4 py-3 font-medium cursor-pointer hover:text-slate-200"
                  onClick={() => toggleSort(key as keyof DengueRecord)}
                >
                  {key === "predicted_risk_label" ? "Risk" : key.replace(/_/g, " ")}
                  {sortKey === key && (sortDir === "asc" ? " ↑" : " ↓")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.map((row, i) => (
              <tr key={row.region + i} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3 text-slate-200">{row.region}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      row.predicted_risk_label === "High"
                        ? "bg-red-500/20 text-red-400"
                        : row.predicted_risk_label === "Medium"
                        ? "bg-amber-500/20 text-amber-400"
                        : "bg-emerald-500/20 text-emerald-400"
                    }`}
                  >
                    {row.predicted_risk_label}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-300">{row.rainfall_mm}</td>
                <td className="px-4 py-3 text-slate-300">{row.humidity}</td>
                <td className="px-4 py-3 text-slate-300">{row.temperature_c}</td>
                <td className="px-4 py-3 text-slate-300">{row.sanitation_score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-4 border-t border-white/10 flex items-center justify-between text-sm text-slate-400">
        <span>
          Showing {page * PAGE_SIZE + 1}-{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2">Page {page + 1} / {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:pointer-events-none"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
