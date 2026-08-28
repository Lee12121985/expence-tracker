import type { ColorTokens } from './colors';
import { darkColors, lightColors } from './colors';
import { radius } from './radius';
import { darkShadows, lightShadows, type ShadowTokens } from './shadows';
import { layout, spacing } from './spacing';
import { typography, type TypographyTokens } from './typography';

export type ThemeMode = 'light' | 'dark';
export type ThemePreference = ThemeMode | 'system';

export type AppTheme = {
  mode: ThemeMode;
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  shadows: ShadowTokens;
  typography: TypographyTokens;
  layout: typeof layout;
};

export function createTheme(mode: ThemeMode): AppTheme {
  const dark = mode === 'dark';
  return {
    mode,
    colors: dark ? darkColors : lightColors,
    spacing,
    radius,
    shadows: dark ? darkShadows : lightShadows,
    typography,
    layout,
  };
}

export const lightTheme = createTheme('light');
export const darkTheme = createTheme('dark');

export { colors, palette } from './colors';
export { spacing, layout } from './spacing';
export { radius } from './radius';
export { typography } from './typography';
