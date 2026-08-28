export const palette = {
  primary: '#6C5CE7',
  primaryPressed: '#5B4BD5',
  secondary: '#885CF6',
  cyan: '#22D3EE',
  mint: '#10B981',
  amber: '#FFAC5A',
  slate: '#64748B',
  lightGray: '#F1F5F9',
  darkNavy: '#0F172A',
  white: '#FFFFFF',
  black: '#000000',
  danger: '#EF4444',
  gradientStart: '#6C5CE7',
  gradientEnd: '#22D3EE',
} as const;

export type ColorTokens = {
  background: string;
  surface: string;
  surfaceMuted: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  border: string;
  primary: string;
  primaryPressed: string;
  primaryMuted: string;
  secondary: string;
  success: string;
  successMuted: string;
  warning: string;
  warningMuted: string;
  danger: string;
  cyan: string;
  tabBar: string;
  overlay: string;
  income: string;
  expense: string;
  incomeSurface: string;
  expenseSurface: string;
  chartStroke: string;
  chartFill: string;
  fabIcon: string;
  onPrimary: string;
};

export const lightColors: ColorTokens = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  surfaceElevated: '#FFFFFF',
  text: '#0F172A',
  textSecondary: '#64748B',
  textTertiary: '#94A3B8',
  border: '#E2E8F0',
  primary: palette.primary,
  primaryPressed: palette.primaryPressed,
  primaryMuted: 'rgba(108, 92, 231, 0.12)',
  secondary: palette.secondary,
  success: palette.mint,
  successMuted: 'rgba(16, 185, 129, 0.12)',
  warning: palette.amber,
  warningMuted: 'rgba(255, 172, 90, 0.14)',
  danger: palette.danger,
  cyan: palette.cyan,
  tabBar: '#FFFFFF',
  overlay: 'rgba(15, 23, 42, 0.45)',
  income: palette.mint,
  expense: palette.amber,
  incomeSurface: 'rgba(34, 211, 238, 0.12)',
  expenseSurface: 'rgba(255, 172, 90, 0.14)',
  chartStroke: palette.primary,
  chartFill: 'rgba(108, 92, 231, 0.18)',
  fabIcon: palette.white,
  onPrimary: palette.white,
};

export const darkColors: ColorTokens = {
  background: '#0F172A',
  surface: '#1A2436',
  surfaceMuted: '#243044',
  surfaceElevated: '#243044',
  text: '#FFFFFF',
  textSecondary: '#94A3B8',
  textTertiary: '#64748B',
  border: 'rgba(148, 163, 184, 0.16)',
  primary: palette.primary,
  primaryPressed: palette.primaryPressed,
  primaryMuted: 'rgba(108, 92, 231, 0.22)',
  secondary: palette.secondary,
  success: palette.mint,
  successMuted: 'rgba(16, 185, 129, 0.16)',
  warning: palette.amber,
  warningMuted: 'rgba(255, 172, 90, 0.16)',
  danger: '#F87171',
  cyan: palette.cyan,
  tabBar: '#152033',
  overlay: 'rgba(0, 0, 0, 0.55)',
  income: palette.mint,
  expense: palette.amber,
  incomeSurface: 'rgba(16, 185, 129, 0.14)',
  expenseSurface: 'rgba(255, 172, 90, 0.12)',
  chartStroke: palette.mint,
  chartFill: 'rgba(16, 185, 129, 0.22)',
  fabIcon: palette.white,
  onPrimary: palette.white,
};

/** Backward-compatible tokens for leftover SMS/API screens. */
export const colors = {
  primary: palette.primary,
  background: darkColors.background,
  card: darkColors.surface,
  text: darkColors.text,
  textMuted: darkColors.textSecondary,
  danger: darkColors.danger,
  income: darkColors.success,
  accent: darkColors.cyan,
  border: '#334155',
};
