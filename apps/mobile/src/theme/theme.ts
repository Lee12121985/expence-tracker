import { MD3DarkTheme } from 'react-native-paper';

export const colors = {
  primary: '#2DD4BF',
  primaryMuted: 'rgba(45, 212, 191, 0.16)',
  background: '#0A0E14',
  surface: '#111820',
  card: '#171E28',
  cardElevated: '#1C2430',
  text: '#F4F7FB',
  textMuted: '#8B9BB4',
  textSubtle: '#5C6B80',
  danger: '#FB7185',
  income: '#34D399',
  expense: '#FB7185',
  accent: '#7DD3FC',
  border: 'rgba(148, 163, 184, 0.14)',
  tabBar: '#0D1219',
  chip: '#1A2330',
  header: '#0D1219',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const appTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: colors.primary,
    background: colors.background,
    surface: colors.card,
    surfaceVariant: colors.cardElevated,
    onSurface: colors.text,
    onBackground: colors.text,
    error: colors.danger,
    outline: colors.border,
    secondary: colors.accent,
  },
};
