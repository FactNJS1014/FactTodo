'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  subtext?: string;
  isAlert?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  color,
  subtext,
  isAlert = false,
}) => {
  return (
    <div
      className={`gaming-card p-4 flex items-center justify-between relative overflow-hidden ${
        isAlert && value > 0 ? 'border-rose-500/50 shadow-rose-950/40' : ''
      }`}
    >
      <div className="flex flex-col">
        <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-semibold">
          {title}
        </span>
        <div className="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight text-white mt-1">
          {value}
        </div>
        {subtext && <span className="text-[11px] text-slate-400 font-mono mt-1">{subtext}</span>}
      </div>

      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${color}`}
      >
        <Icon className="w-6 h-6" />
      </div>

      {/* Decorative corner accent */}
      <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-cyan-500/10 to-transparent pointer-events-none" />
    </div>
  );
};
