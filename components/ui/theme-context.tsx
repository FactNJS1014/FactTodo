'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light' | 'fifa';

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>('dark');

  useEffect(() => {
    const saved = (localStorage.getItem('facttodo_theme') as ThemeMode) || 'dark';
    document.documentElement.classList.remove('light', 'dark', 'fifa');
    document.documentElement.classList.add(saved);
    if (saved !== 'dark') {
      const timer = setTimeout(() => {
        setThemeState(saved);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    localStorage.setItem('facttodo_theme', mode);
    document.documentElement.classList.remove('light', 'dark', 'fifa');
    document.documentElement.classList.add(mode);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
