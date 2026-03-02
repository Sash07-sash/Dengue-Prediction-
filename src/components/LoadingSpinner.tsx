"use client";

import { motion } from "framer-motion";

export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
      <motion.div
        className="h-12 w-12 rounded-full border-2 border-emerald-500/30 border-t-emerald-400"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
      <p className="text-slate-400 text-sm">Loading data...</p>
    </div>
  );
}
