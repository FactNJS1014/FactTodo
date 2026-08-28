'use client';

import React from 'react';
import { Target, Zap } from 'lucide-react';

interface ProgressCardProps {
  completedCount: number;
  totalCount: number;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  completedCount,
  totalCount,
}) => {
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="gaming-card p-5 relative overflow-hidden font-sans">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Zap className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white font-mono uppercase tracking-wider">
              Today&apos;s Progress
            </h3>
            <p className="text-[11px] text-slate-400 font-mono">
              {completedCount} of {totalCount} tasks completed
            </p>
          </div>
        </div>

        <div className="text-xl font-extrabold font-mono text-cyan-400 tracking-tight">
          {percentage}%
        </div>
      </div>

      {/* FIFA XP/Health Style Progress Bar */}
      <div className="relative w-full h-4 bg-slate-900 rounded-full border border-slate-700/80 overflow-hidden p-0.5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-400 transition-all duration-500 shadow-lg shadow-cyan-500/50"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mt-2">
        <span>0% Initialization</span>
        <span>100% Target Met</span>
      </div>
    </div>
  );
};
