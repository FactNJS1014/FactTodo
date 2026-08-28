'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useTheme, ThemeMode } from '@/components/ui/theme-context';
import { NotificationDropdown } from '@/components/notifications/notification-dropdown';
import { Search, Sun, Moon, Shield, Menu, User as UserIcon } from 'lucide-react';

interface NavbarProps {
  onOpenCommandPalette: () => void;
  onToggleMobileSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCommandPalette,
  onToggleMobileSidebar,
}) => {
  const { profile, user } = useAuth();
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    if (theme === 'dark') setTheme('fifa');
    else if (theme === 'fifa') setTheme('light');
    else setTheme('dark');
  };

  const displayName = profile?.displayName || user?.displayName || 'Tactical User';
  const photoURL = profile?.photoURL || user?.photoURL;

  return (
    <header className="sticky top-0 z-30 w-full h-16 bg-[#080e1e]/90 border-b border-cyan-500/20 backdrop-blur-xl px-4 lg:px-6 flex items-center justify-between font-sans">
      {/* Mobile Toggle & Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-xl bg-slate-900/80 border border-slate-700/60 text-slate-300 hover:text-cyan-400"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 via-cyan-400 to-blue-500 p-0.5 shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-400/50 transition duration-300">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Shield className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition duration-300" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-cyan-400 via-blue-300 to-white bg-clip-text text-transparent font-mono">
              FactTodo
            </span>
            <span className="text-[9px] font-mono tracking-widest text-cyan-400/70 uppercase -mt-1">
              Tactical Task OS
            </span>
          </div>
        </Link>
      </div>

      {/* Global Search Bar Trigger */}
      <div className="hidden md:flex flex-1 max-w-md mx-6">
        <button
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-900/80 border border-slate-700/60 hover:border-cyan-500/40 text-slate-400 hover:text-slate-200 text-xs font-mono transition shadow-inner"
        >
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-cyan-400" />
            <span>Search tasks, categories...</span>
          </div>
          <kbd className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 border border-slate-700 font-mono">
            Ctrl + K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Search trigger on small screens */}
        <button
          onClick={onOpenCommandPalette}
          className="md:hidden p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 text-slate-300 hover:text-cyan-400"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Theme Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 transition"
          title={`Current theme: ${theme}. Click to cycle.`}
          aria-label="Toggle Theme"
        >
          {theme === 'light' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : theme === 'fifa' ? (
            <Shield className="w-5 h-5 text-cyan-400" />
          ) : (
            <Moon className="w-5 h-5 text-cyan-300" />
          )}
        </button>

        {/* Notification Bell */}
        <NotificationDropdown />

        {/* User Profile */}
        <Link
          href="/profile"
          className="flex items-center gap-3 p-1 pl-2 pr-3 rounded-full bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 transition group"
        >
          {photoURL ? (
            <img
              src={photoURL}
              alt={displayName}
              className="w-7 h-7 rounded-full object-cover ring-2 ring-cyan-500/40 group-hover:ring-cyan-400"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-cyan-400 text-xs font-bold font-mono">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="hidden sm:inline text-xs font-medium text-slate-200 group-hover:text-cyan-300 font-mono truncate max-w-[120px]">
            {displayName}
          </span>
        </Link>
      </div>
    </header>
  );
};
