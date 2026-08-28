'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Loader2 } from 'lucide-react';

export default function RootPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen bg-[#070b19] text-cyan-400 flex flex-col items-center justify-center p-4">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
        <div className="absolute inset-0 rounded-full blur-md bg-cyan-500/10 animate-pulse" />
      </div>
      <div className="mt-4 text-xs tracking-widest uppercase text-cyan-300/80 font-mono flex items-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
        Initializing FactTodo System...
      </div>
    </div>
  );
}
