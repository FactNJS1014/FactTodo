'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#070b19] flex flex-col items-center justify-center p-4 font-sans text-slate-100">
      <div className="gaming-card p-8 max-w-md w-full text-center border-rose-500/40">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex items-center justify-center text-rose-400 mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 animate-pulse" />
        </div>
        <h2 className="text-lg font-bold font-mono text-white uppercase tracking-wider mb-2">
          Something went wrong
        </h2>
        <p className="text-xs text-slate-400 font-mono mb-6 leading-relaxed">
          An unhandled anomaly was encountered. Please try re-initializing the operation.
        </p>
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs uppercase font-bold tracking-wider shadow-lg shadow-rose-950/50 transition"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </button>
      </div>
    </div>
  );
}
