import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { recordThemeInit, recordThemeToggle } from '../lib/analytics.js';

const THEME_STORAGE_KEY = 'portfolio_theme';
const ThemeContext = createContext(null);

function getInitialThemeState() {
  if (typeof window === 'undefined') {
    return { theme: 'light', source: 'default' };
  }

  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return { theme: stored, source: 'stored' };
    }
  } catch {
    // Ignorar errores de acceso a localStorage
  }

  const domTheme = document.documentElement?.dataset?.theme;
  if (domTheme === 'light' || domTheme === 'dark') {
    return { theme: domTheme, source: 'default' };
  }

  return { theme: 'light', source: 'default' };
}

function applyThemeToDom(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#111513' : '#EEF2EE');
  }
}

export function ThemeProvider({ children }) {
  const initialRef = useRef(null);
  if (initialRef.current === null) {
    initialRef.current = getInitialThemeState();
  }

  const [theme, setThemeState] = useState(() => initialRef.current.theme);
  const initTrackedRef = useRef(false);

  useEffect(() => {
    applyThemeToDom(theme);
    if (!initTrackedRef.current) {
      initTrackedRef.current = true;
      recordThemeInit(initialRef.current.theme, initialRef.current.source);
    }
  }, [theme]);

  const setTheme = useCallback(
    (nextTheme) => {
      if (nextTheme !== 'dark' && nextTheme !== 'light') return;
      if (nextTheme === theme) return;

      const prevTheme = theme;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Silencioso si el almacenamiento está bloqueado
      }
      applyThemeToDom(nextTheme);
      setThemeState(nextTheme);
      recordThemeToggle(prevTheme, nextTheme);
    },
    [theme]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme debe utilizarse dentro de ThemeProvider');
  }
  return ctx;
}
