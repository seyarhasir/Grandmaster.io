/**
 * Design System Configuration
 * Defines consistent colors, spacing, and typography for the application
 */

export const colors = {
  // Primary colors - solid blue and dark blue palette
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6', // Primary blue
    600: '#2563eb', // Darker blue
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  // Dark theme colors
  dark: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a', // Darkest
    950: '#020617',
  },
  // Accent colors
  accent: {
    emerald: '#10b981',
    amber: '#f59e0b',
    red: '#ef4444',
    yellow: '#eab308',
  },
  // Status colors
  status: {
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
  },
} as const;

export const spacing = {
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  '2xl': '3rem',   // 48px
  '3xl': '4rem',   // 64px
  '4xl': '6rem',   // 96px
} as const;

export const typography = {
  fontFamily: {
    sans: ['Inter', 'sans-serif'],
    serif: ['Cinzel', 'serif'],
  },
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
    '5xl': '3rem',     // 48px
  },
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    black: 900,
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

export const borderRadius = {
  none: '0',
  sm: '0.125rem',   // 2px
  md: '0.375rem',   // 6px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  full: '9999px',
} as const;

export const shadows = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
} as const;

// Component-specific design tokens
export const components = {
  button: {
    primary: {
      bg: colors.primary[600],
      hover: colors.primary[500],
      text: '#ffffff',
      padding: `${spacing.sm} ${spacing.lg}`,
      borderRadius: borderRadius.lg,
    },
    secondary: {
      bg: colors.dark[800],
      hover: colors.dark[700],
      text: colors.dark[200],
      padding: `${spacing.sm} ${spacing.lg}`,
      borderRadius: borderRadius.lg,
    },
  },
  card: {
    bg: colors.dark[900],
    border: colors.dark[800],
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
  },
  board: {
    lightSquare: '#cbd5e1', // slate-300
    darkSquare: '#475569',  // slate-600
    highlight: 'rgba(234, 179, 8, 0.5)', // yellow-500 with opacity
    check: 'rgba(239, 68, 68, 0.6)', // red-500
    selected: 'rgba(59, 130, 246, 0.5)', // blue-500
  },
} as const;

