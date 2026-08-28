import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { ThemeProvider } from '@/components/ui/theme-context';
import { ToastProvider } from '@/components/ui/toast';
import { AuthGuard } from '@/components/auth/auth-guard';

export const metadata: Metadata = {
  title: 'FactTodo - Tactical Gaming Todo OS',
  description: 'FIFA Online inspired gaming UI TodoList Management System built with Next.js & Firebase.',
  openGraph: {
    title: 'FactTodo - Tactical Gaming Todo OS',
    description: 'FIFA Online inspired gaming UI TodoList Management System built with Next.js & Firebase.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#070b19] text-slate-100 antialiased font-sans min-h-screen">
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <AuthGuard>{children}</AuthGuard>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
