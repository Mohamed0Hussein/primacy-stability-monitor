// src/theme/ThemeProvider.tsx
import React, { useState, useEffect } from 'react';
import { ThemeContext } from '../hooks/useTheme';
import { themes } from '../themes/themes';
import type { Theme, ThemeName } from '../themes/themes';

// Exposes the active theme to CSS: colours as --app-*, and the radius/font
// tokens under the names Tailwind's utilities read (rounded-lg →
// --radius-lg, font-sans → --font-sans), so plain classes follow the design.
function applyThemeVariables(theme: Theme) {
  const root = document.documentElement.style;
  for (const [key, value] of Object.entries(theme.colors)) {
    root.setProperty(`--app-${key.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}`, value);
  }
  const { radius, fontSans, fontMono, fontDisplay } = theme.tokens;
  for (const [key, value] of Object.entries(radius)) {
    root.setProperty(key === 'pill' ? '--app-radius-pill' : `--radius-${key}`, value);
  }
  root.setProperty('--font-sans', fontSans);
  root.setProperty('--font-mono', fontMono);
  root.setProperty('--font-display', fontDisplay);
  document.body.style.backgroundColor = theme.colors.background;
  document.body.style.color = theme.colors.text;
}

interface ThemeProviderProps {
  children: React.ReactNode;
}

export default function ThemeProvider({ children }: ThemeProviderProps) {
  const [themeName, setThemeName] = useState<ThemeName>(() => {
    if (typeof window === 'undefined') return 'light';
    
    const saved = localStorage.getItem('theme') as ThemeName;
    if (saved && (saved === 'light' || saved === 'dark')) {
      return saved;
    }
    
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  });

  useEffect(() => {
    localStorage.setItem('theme', themeName);
    document.documentElement.className = themeName;
    applyThemeVariables(themes[themeName]);
  }, [themeName]);

  const toggleTheme = () => {
    setThemeName(prev => prev === 'light' ? 'dark' : 'light');
  };

  const setTheme = (name : ThemeName) => {
    setThemeName(name)
  }
  
  return (
    <ThemeContext.Provider value={{ 
      theme: themes[themeName], 
      themeName, 
      toggleTheme, 
      setTheme,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}