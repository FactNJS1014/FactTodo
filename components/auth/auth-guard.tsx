'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Loader2 } from 'lucide-react';

const PROTECTED_ROUTES = [
  '/dashboard',
  '/todos',
  '/categories',
  '/profile',
  '/settings',
];

const AUTH_ROUTES = ['/login', '/register', '/forgot-password'];

export const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
      pathname.startsWith(route)
    );
    const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

    if (!user && isProtectedRoute) {
      router.replace('/login');
    } else if (user && isAuthRoute) {
      router.replace('/dashboard');
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b19] text-cyan-400 flex flex-col items-center justify-center p-4">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
          <div className="absolute inset-0 rounded-full blur-md bg-cyan-500/10 animate-pulse" />
        </div>
        <div className="mt-4 text-xs tracking-widest uppercase text-cyan-300/80 font-mono flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
          Authenticating FactTodo...
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
