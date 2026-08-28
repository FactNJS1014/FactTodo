'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#070b19] flex flex-col items-center justify-center p-4 font-sans text-slate-100">
      <div className="gaming-card p-8 max-w-md w-full text-center border-cyan-500/30">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold font-mono text-cyan-400 tracking-tight mb-1">
          404 - SECTOR NOT FOUND
        </h2>
        <p className="text-xs text-slate-400 font-mono mb-6">
          The requested path does not exist in FactTodo OS.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl gaming-btn-primary font-mono text-xs uppercase font-bold tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </div>
  );
}
