import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type Theme = 'simi' | 'simiLight';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Applique le thème immédiatement avant même le rendu React
// pour éviter tout flash de l'ancien thème
const getInitialTheme = (): Theme => {
  try {
    const saved = localStorage.getItem('simi-theme');
    if (saved === 'simi' || saved === 'simiLight') return saved;
  } catch {}
  return 'simi';
};

const initialTheme = getInitialTheme();
document.documentElement.setAttribute('data-theme', initialTheme);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('simi-theme', theme); } catch {}
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'simi' ? 'simiLight' : 'simi');

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'simi', toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
