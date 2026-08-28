import { Platform, type TextStyle } from 'react-native';

export const fontFamily = {
  heading: Platform.select({
    ios: 'HankenGrotesk_700Bold',
    android: 'HankenGrotesk_700Bold',
    default: 'HankenGrotesk_700Bold',
  }) as string,
  headingSemi: Platform.select({
    ios: 'HankenGrotesk_600SemiBold',
    android: 'HankenGrotesk_600SemiBold',
    default: 'HankenGrotesk_600SemiBold',
  }) as string,
  body: Platform.select({
    ios: 'Inter_400Regular',
    android: 'Inter_400Regular',
    default: 'Inter_400Regular',
  }) as string,
  bodyMedium: Platform.select({
    ios: 'Inter_500Medium',
    android: 'Inter_500Medium',
    default: 'Inter_500Medium',
  }) as string,
  bodySemi: Platform.select({
    ios: 'Inter_600SemiBold',
    android: 'Inter_600SemiBold',
    default: 'Inter_600SemiBold',
  }) as string,
};

export type TypographyTokens = {
  display: TextStyle;
  h1: TextStyle;
  h2: TextStyle;
  h3: TextStyle;
  body: TextStyle;
  bodyMedium: TextStyle;
  caption: TextStyle;
  label: TextStyle;
  button: TextStyle;
  numericLarge: TextStyle;
  numericMedium: TextStyle;
};

export const typography: TypographyTokens = {
  display: {
    fontFamily: fontFamily.heading,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  h1: {
    fontFamily: fontFamily.heading,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  h2: {
    fontFamily: fontFamily.headingSemi,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  h3: {
    fontFamily: fontFamily.bodySemi,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  body: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  bodyMedium: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  caption: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
  label: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  button: {
    fontFamily: fontFamily.bodySemi,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
  },
  numericLarge: {
    fontFamily: fontFamily.heading,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  numericMedium: {
    fontFamily: fontFamily.headingSemi,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
};
