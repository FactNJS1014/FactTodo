'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { notificationService } from '@/lib/services/notification.service';
import { NotificationItem } from '@/types/notification';
import { Bell, Check, Clock, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export const NotificationDropdown: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;
    const load = async () => {
      try {
        const items = await notificationService.getNotifications(user.uid);
        if (isMounted) {
          setNotifications(items);
        }
      } catch (err) {
        console.error('Failed to load notifications', err);
      }
    };
    load();
    const interval = setInterval(load, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    if (!user) return;
    await notificationService.markAllAsRead(user.uid);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleMarkRead = async (id: string) => {
    if (!user) return;
    await notificationService.markAsRead(id, user.uid);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 transition"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-bold text-slate-950 shadow-lg shadow-cyan-500/50 animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-3 z-50 w-80 sm:w-96 rounded-2xl bg-[#0d1527] border border-cyan-500/30 shadow-2xl shadow-cyan-950/50 p-4 font-sans text-slate-200 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-cyan-400" />
                <h3 className="font-semibold text-sm tracking-wide text-white uppercase font-mono">
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs bg-cyan-500/20 text-cyan-300 font-mono">
                    {unreadCount} new
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono transition"
                >
                  <Check className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 font-mono">
                  No notifications available
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleMarkRead(item.id)}
                    className={`p-3 rounded-xl border transition cursor-pointer flex items-start gap-3 ${
                      item.read
                        ? 'bg-slate-900/40 border-slate-800/80 text-slate-400'
                        : 'bg-slate-800/70 border-cyan-500/40 text-slate-100 shadow-sm shadow-cyan-950/20'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {item.type === 'OVERDUE' && <AlertTriangle className="w-4 h-4 text-rose-400" />}
                      {item.type === 'DUE_SOON' && <Clock className="w-4 h-4 text-amber-400" />}
                      {item.type === 'COMPLETED' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                      {item.type === 'SYSTEM' && <Info className="w-4 h-4 text-cyan-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-xs leading-snug">{item.title}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-normal">
                        {item.message}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-1">
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
