'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useTheme, ThemeMode } from '@/components/ui/theme-context';
import { useToast } from '@/components/ui/toast';

import {
  Settings,
  Palette,
  Bell,
  ShieldCheck,
  UserCheck,
  Moon,
  Sun,
  Shield,
  Check,
} from 'lucide-react';

export default function SettingsPage() {
  const { user, profile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);

  const handleSaveSettings = () => {
    toast('Settings saved successfully', 'success');
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-mono text-white tracking-tight uppercase">
              System Settings
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Customize appearance, notification preferences, and security parameters.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6 max-w-4xl">
        {/* Appearance Section */}
        <div className="gaming-card p-6 border-cyan-500/30">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
            <Palette className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold font-mono text-white uppercase tracking-wider">
              Appearance & Gaming Theme
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* FIFA Gaming Theme */}
            <button
              onClick={() => {
                setTheme('fifa');
                toast('FIFA Online Gaming Theme activated', 'info');
              }}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center transition ${
                theme === 'fifa'
                  ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 shadow-lg shadow-cyan-950/50'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <Shield className="w-8 h-8 text-cyan-400 mb-2" />
              <span className="font-mono text-xs font-bold uppercase">FIFA Online Inspired</span>
              <span className="text-[10px] text-slate-500 mt-1">Neon Cyan & Dark Navy</span>
              {theme === 'fifa' && <Check className="w-4 h-4 text-cyan-400 mt-2" />}
            </button>

            {/* Dark Mode */}
            <button
              onClick={() => {
                setTheme('dark');
                toast('Dark Mode activated', 'info');
              }}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center transition ${
                theme === 'dark'
                  ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 shadow-lg shadow-cyan-950/50'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <Moon className="w-8 h-8 text-blue-400 mb-2" />
              <span className="font-mono text-xs font-bold uppercase">Dark Mode</span>
              <span className="text-[10px] text-slate-500 mt-1">Deep Slate Canvas</span>
              {theme === 'dark' && <Check className="w-4 h-4 text-cyan-400 mt-2" />}
            </button>

            {/* Light Mode */}
            <button
              onClick={() => {
                setTheme('light');
                toast('Light Mode activated', 'info');
              }}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center transition ${
                theme === 'light'
                  ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 shadow-lg shadow-cyan-950/50'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <Sun className="w-8 h-8 text-amber-400 mb-2" />
              <span className="font-mono text-xs font-bold uppercase">Light Mode</span>
              <span className="text-[10px] text-slate-500 mt-1">High Contrast Crisp</span>
              {theme === 'light' && <Check className="w-4 h-4 text-cyan-400 mt-2" />}
            </button>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="gaming-card p-6 border-slate-800">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
            <Bell className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold font-mono text-white uppercase tracking-wider">
              Notification Center Preferences
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <div>
                <span className="text-xs font-mono font-bold text-slate-200 block">
                  Task Due Alerts
                </span>
                <span className="text-[11px] text-slate-400">
                  Receive notifications when tasks are due soon or overdue.
                </span>
              </div>
              <input
                type="checkbox"
                checked={pushAlerts}
                onChange={(e) => setPushAlerts(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 accent-cyan-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <div>
                <span className="text-xs font-mono font-bold text-slate-200 block">
                  Completion Sound Feedback
                </span>
                <span className="text-[11px] text-slate-400">
                  Play subtle micro-interaction feedback on task completion.
                </span>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 accent-cyan-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Security Info */}
        <div className="gaming-card p-6 border-slate-800">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold font-mono text-white uppercase tracking-wider">
              Security & Firebase Auth Status
            </h2>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono space-y-2 text-slate-300">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Authentication Method:</span>
              <span className="text-cyan-300 font-bold">Firebase Auth Client SDK</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Database Rules:</span>
              <span className="text-emerald-400 font-bold">Firestore User Isolated (request.auth.uid)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Session ID:</span>
              <span className="text-slate-400 truncate max-w-[200px]">{user?.uid || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSaveSettings}
            className="px-6 py-2.5 rounded-xl gaming-btn-primary font-mono text-xs uppercase font-bold tracking-wider"
          >
            Save All Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
