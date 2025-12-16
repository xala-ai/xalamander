'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Theme, ThemeName, themes } from './theme-config';

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: ThemeName) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(themes.viceCity);

  useEffect(() => {
    // Check if there's a saved theme in localStorage
    const savedTheme = localStorage.getItem('xalamander-theme') as ThemeName | null;
    if (savedTheme && themes[savedTheme]) {
      setThemeState(themes[savedTheme]);
    }
  }, []);

  const setTheme = (themeName: ThemeName) => {
    setThemeState(themes[themeName]);
    localStorage.setItem('xalamander-theme', themeName);
    
    // Apply theme colors to CSS variables
    document.documentElement.style.setProperty('--color-primary', themes[themeName].colors.primary);
    document.documentElement.style.setProperty('--color-secondary', themes[themeName].colors.secondary);
    document.documentElement.style.setProperty('--color-background', themes[themeName].colors.background);
    document.documentElement.style.setProperty('--color-foreground', themes[themeName].colors.foreground);
    document.documentElement.style.setProperty('--color-card', themes[themeName].colors.card);
    document.documentElement.style.setProperty('--color-accent', themes[themeName].colors.accent);
    document.documentElement.style.setProperty('--color-border', themes[themeName].colors.border);
    document.documentElement.style.setProperty('--color-muted', themes[themeName].colors.muted);
    
    document.documentElement.style.setProperty('--gradient-primary', themes[themeName].gradients.primary);
    document.documentElement.style.setProperty('--gradient-secondary', themes[themeName].gradients.secondary);
    document.documentElement.style.setProperty('--gradient-accent', themes[themeName].gradients.accent);
  };

  useEffect(() => {
    // Apply initial theme
    setTheme(theme.name);
  }, [theme.name]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
} 