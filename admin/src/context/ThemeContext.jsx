import { createContext, useContext, useState, useEffect } from 'react';

const PALETTES = {
  light: {
    label: 'Claro',
    primary: '#2563EB',
    primary50: '#EFF6FF',
    primary100: '#DBEAFE',
    primary200: '#BFDBFE',
    primary600: '#2563EB',
    primary700: '#1D4ED8',
    accent: '#7C3AED',
    onPrimary: '#FFFFFF',
    onPrimaryLight: '#1E40AF',
  },
  indigo: {
    label: 'Indigo',
    primary: '#6366F1',
    primary50: '#EEF2FF',
    primary100: '#E0E7FF',
    primary200: '#C7D2FE',
    primary600: '#4F46E5',
    primary700: '#4338CA',
    accent: '#EC4899',
    onPrimary: '#FFFFFF',
    onPrimaryLight: '#3730A3',
  },
  emerald: {
    label: 'Esmeralda',
    primary: '#059669',
    primary50: '#ECFDF5',
    primary100: '#D1FAE5',
    primary200: '#A7F3D0',
    primary600: '#059669',
    primary700: '#047857',
    accent: '#6366F1',
    onPrimary: '#FFFFFF',
    onPrimaryLight: '#065F46',
  },
  rose: {
    label: 'Rosa',
    primary: '#E11D48',
    primary50: '#FFF1F2',
    primary100: '#FFE4E6',
    primary200: '#FECDD3',
    primary600: '#E11D48',
    primary700: '#BE123C',
    accent: '#6366F1',
    onPrimary: '#FFFFFF',
    onPrimaryLight: '#9F1239',
  },
  amber: {
    label: 'Ámbar',
    primary: '#D97706',
    primary50: '#FFFBEB',
    primary100: '#FEF3C7',
    primary200: '#FDE68A',
    primary600: '#D97706',
    primary700: '#B45309',
    accent: '#6366F1',
    onPrimary: '#FFFFFF',
    onPrimaryLight: '#92400E',
  },
  cyan: {
    label: 'Cian',
    primary: '#0891B2',
    primary50: '#ECFEFF',
    primary100: '#CFFAFE',
    primary200: '#A5F3FC',
    primary600: '#0891B2',
    primary700: '#0E7490',
    accent: '#F43F5E',
    onPrimary: '#FFFFFF',
    onPrimaryLight: '#155E75',
  },
  violet: {
    label: 'Violeta',
    primary: '#7C3AED',
    primary50: '#F5F3FF',
    primary100: '#EDE9FE',
    primary200: '#DDD6FE',
    primary600: '#7C3AED',
    primary700: '#6D28D9',
    accent: '#EC4899',
    onPrimary: '#FFFFFF',
    onPrimaryLight: '#5B21B6',
  },
  slate: {
    label: 'Gris',
    primary: '#475569',
    primary50: '#F8FAFC',
    primary100: '#F1F5F9',
    primary200: '#E2E8F0',
    primary600: '#475569',
    primary700: '#334155',
    accent: '#6366F1',
    onPrimary: '#FFFFFF',
    onPrimaryLight: '#1E293B',
  },
  teal: {
    label: 'Teal',
    primary: '#0D9488',
    primary50: '#F0FDFA',
    primary100: '#CCFBF1',
    primary200: '#99F6E4',
    primary600: '#0D9488',
    primary700: '#0F766E',
    accent: '#F43F5E',
    onPrimary: '#FFFFFF',
    onPrimaryLight: '#115E59',
  },
};

function getInitialDark() {
  const saved = localStorage.getItem('admin-dark-mode');
  if (saved !== null) return saved === 'true';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getInitialPalette() {
  const saved = localStorage.getItem('admin-palette');
  return saved && PALETTES[saved] ? saved : 'indigo';
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(getInitialDark);
  const [paletteKey, setPaletteKey] = useState(getInitialPalette);
  const palette = PALETTES[paletteKey];

  useEffect(() => {
    localStorage.setItem('admin-dark-mode', dark);
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    localStorage.setItem('admin-palette', paletteKey);
    const p = PALETTES[paletteKey];
    const root = document.documentElement;
    root.style.setProperty('--color-primary', p.primary);
    root.style.setProperty('--color-primary-50', p.primary50);
    root.style.setProperty('--color-primary-100', p.primary100);
    root.style.setProperty('--color-primary-200', p.primary200);
    root.style.setProperty('--color-primary-600', p.primary600);
    root.style.setProperty('--color-primary-700', p.primary700);
    root.style.setProperty('--color-accent', p.accent);
    root.style.setProperty('--color-on-primary', p.onPrimary);
    root.style.setProperty('--color-on-primary-light', p.onPrimaryLight);
  }, [paletteKey]);

  const toggleDark = () => setDark((d) => !d);
  const setPalette = (key) => setPaletteKey(key);

  const themeStyle = {
    primary: { color: palette.primary },
    primaryBg: { backgroundColor: palette.primary },
    primaryBgLight: { backgroundColor: palette.primary50 },
    primaryBorder: { borderColor: palette.primary },
    primaryBorderLight: { borderColor: palette.primary200 },
    primaryText: { color: palette.primary },
    onPrimary: { color: palette.onPrimary },
    onPrimaryLight: { color: palette.onPrimaryLight },
    accent: { color: palette.accent },
    accentBg: { backgroundColor: palette.accent },
  };

  return (
    <ThemeContext.Provider value={{ dark, toggleDark, paletteKey, palette, setPalette, palettes: PALETTES, themeStyle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
