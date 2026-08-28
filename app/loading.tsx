import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#070b19] flex flex-col items-center justify-center p-4 text-cyan-400">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
      </div>
      <div className="mt-4 text-xs font-mono tracking-widest uppercase text-cyan-300/80">
        Loading Operations...
      </div>
    </div>
  );
}
