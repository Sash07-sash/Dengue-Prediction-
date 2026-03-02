"use client";

import { AlertCircle } from "lucide-react";

export default function ErrorState({
  message = "Failed to load data.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] gap-4 p-6 rounded-2xl bg-red-500/10 border border-red-500/20">
      <AlertCircle className="h-12 w-12 text-red-400" />
      <p className="text-slate-300 text-center">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 font-medium transition"
        >
          Retry
        </button>
      )}
    </div>
  );
}
