/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    primary: '#146C43',
    primaryPressed: '#0F5934',
    onPrimary: '#ffffff',
    brandSurface: '#146C43',
    onBrandSurface: '#ffffff',
    leafAccent: '#4C9A5D',
    leafMuted: '#E4EFE2',
    statusPending: '#D6484A',
    statusLate: '#D6A017',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    primary: '#3DBA79',
    primaryPressed: '#2F9C63',
    onPrimary: '#00230F',
    // Brand surfaces stay a deep green in both schemes: `primary` in dark is a
    // bright mint, which is glaring as a full-page background — and its
    // `onPrimary` counterpart is near-black, unreadable on deep green.
    brandSurface: '#0F5934',
    onBrandSurface: '#ffffff',
    leafAccent: '#2E5C3A',
    leafMuted: '#152018',
    statusPending: '#E8696B',
    statusLate: '#E8BB4F',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
export const TabletBreakpoint = 768;
