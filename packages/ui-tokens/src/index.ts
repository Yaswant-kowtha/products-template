// ============================================================
// @repo/ui-tokens — Design tokens shared across web and mobile
// Web: use cssVars or cssTokens
// React Native: use rnTokens
// ============================================================

// ─── Color Palette ───────────────────────────────────────────
export const colors = {
    // Brand (override via packages/config/branding.ts in components)
    primary: '#6366F1',
    primaryDark: '#4F46E5',
    primaryLight: '#818CF8',
    secondary: '#8B5CF6',
    accent: '#EC4899',

    // Neutrals
    gray50: '#F8FAFC',
    gray100: '#F1F5F9',
    gray200: '#E2E8F0',
    gray300: '#CBD5E1',
    gray400: '#94A3B8',
    gray500: '#64748B',
    gray600: '#475569',
    gray700: '#334155',
    gray800: '#1E293B',
    gray900: '#0F172A',

    // Semantic
    success: '#10B981',
    successLight: '#D1FAE5',
    error: '#EF4444',
    errorLight: '#FEE2E2',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    info: '#3B82F6',
    infoLight: '#DBEAFE',

    // Background (dark mode defaults)
    background: '#0F172A',
    surface: '#1E293B',
    surfaceHover: '#263548',
    border: '#334155',

    // Text
    textPrimary: '#F8FAFC',
    textSecondary: '#94A3B8',
    textDisabled: '#475569',
    textInverse: '#0F172A',
} as const;

// ─── Spacing ──────────────────────────────────────────────────
export const spacing = {
    0: 0,
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    8: 32,
    10: 40,
    12: 48,
    16: 64,
    20: 80,
    24: 96,
} as const;

// ─── Typography ───────────────────────────────────────────────
export const typography = {
    fontFamily: {
        sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        mono: "'JetBrains Mono', 'Fira Code', monospace",
    },
    fontSize: {
        xs: 12,
        sm: 14,
        base: 16,
        lg: 18,
        xl: 20,
        '2xl': 24,
        '3xl': 30,
        '4xl': 36,
        '5xl': 48,
    },
    fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
    },
    lineHeight: {
        tight: 1.25,
        normal: 1.5,
        relaxed: 1.75,
    },
} as const;

// ─── Border Radius ────────────────────────────────────────────
export const borderRadius = {
    none: 0,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    '2xl': 24,
    full: 9999,
} as const;

// ─── Shadows ──────────────────────────────────────────────────
export const shadows = {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.35)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.4)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.4)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.4)',
    glow: '0 0 20px rgb(99 102 241 / 0.4)',
} as const;

// ─── Z-Index ──────────────────────────────────────────────────
export const zIndex = {
    base: 0,
    dropdown: 10,
    sticky: 20,
    overlay: 30,
    modal: 40,
    toast: 50,
} as const;

// ─── React Native specific tokens (no CSS strings) ────────────
export const rnTokens = {
    colors,
    spacing,
    borderRadius,
    fontSizes: typography.fontSize,
    fontWeights: typography.fontWeight,
};

// ─── CSS custom properties export (web) ───────────────────────
export const cssVars = `
  :root {
    --color-primary: ${colors.primary};
    --color-primary-dark: ${colors.primaryDark};
    --color-secondary: ${colors.secondary};
    --color-accent: ${colors.accent};
    --color-background: ${colors.background};
    --color-surface: ${colors.surface};
    --color-border: ${colors.border};
    --color-text: ${colors.textPrimary};
    --color-text-muted: ${colors.textSecondary};
    --color-success: ${colors.success};
    --color-error: ${colors.error};
    --color-warning: ${colors.warning};
    --font-sans: ${typography.fontFamily.sans};
    --font-mono: ${typography.fontFamily.mono};
  }
`;
