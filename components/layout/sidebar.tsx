'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  Clock,
  CheckCircle2,
  FolderKanban,
  Settings,
  User,
  LogOut,
  Plus,
  Shield,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenQuickAdd: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen,
  onCloseMobile,
  onOpenQuickAdd,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'My Todos', href: '/todos', icon: CheckSquare },
    { name: 'Today', href: '/todos/today', icon: Calendar },
    { name: 'Upcoming', href: '/todos/upcoming', icon: Clock },
    { name: 'Completed', href: '/todos/completed', icon: CheckCircle2 },
    { name: 'Categories', href: '/categories', icon: FolderKanban },
  ];

  const secondaryItems = [
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const navContent = (
    <div className="flex flex-col h-full py-5 px-3 font-sans">
      {/* Quick Add Button */}
      <div className="px-2 mb-6">
        <button
          onClick={onOpenQuickAdd}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl gaming-btn-primary font-mono text-xs uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>Quick Add Todo</span>
        </button>
      </div>

      {/* Primary Navigation */}
      <div className="space-y-1">
        <div className="text-[10px] font-mono tracking-widest text-slate-500 uppercase px-3 mb-2">
          Tactical Views
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-mono font-medium transition duration-200 relative ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-950/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-cyan-400 rounded-r-full shadow-lg shadow-cyan-400" />
              )}
              <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Secondary Navigation */}
      <div className="mt-8 space-y-1">
        <div className="text-[10px] font-mono tracking-widest text-slate-500 uppercase px-3 mb-2">
          System Configuration
        </div>
        {secondaryItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-mono font-medium transition duration-200 relative ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-cyan-400 rounded-r-full shadow-lg shadow-cyan-400" />
              )}
              <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Footer / Logout */}
      <div className="mt-auto pt-6 px-2 border-t border-slate-800/80">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-mono font-medium text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30 border border-transparent transition"
        >
          <LogOut className="w-4 h-4 text-rose-400" />
          <span>System Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-[#080d1b] border-r border-cyan-500/20 shrink-0 min-h-[calc(100vh-4rem)]">
        {navContent}
      </aside>

      {/* Mobile Sidebar Overlay & Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative w-64 max-w-full bg-[#080d1b] border-r border-cyan-500/30 z-50 flex flex-col h-full shadow-2xl">
            <div className="p-4 flex items-center justify-between border-b border-slate-800">
              <span className="font-mono text-sm text-cyan-400 font-bold uppercase tracking-wider">
                FactTodo Menu
              </span>
              <button
                onClick={onCloseMobile}
                className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
