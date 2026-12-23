/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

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
    brandSurface: '#4CAF50',
    brandSurfaceTop: '#66BB6A',
    brandSurfaceDeep: '#388E3C',
    onBrandSurface: '#ffffff',
    brandInk: '#0B2E13',
    // The canopy of the plantation illustration. The app header carries it so
    // that on the Activités screen the header and the top of the banner read as
    // one surface instead of two greens meeting in a seam.
    canopy: '#4E9A5E',
    leafAccent: '#4C9A5D',
    leafMuted: '#E4EFE2',
    statusPending: '#D6484A',
    // The navy the "terminés" dial is drawn in. Kept distinct from `primary`
    // because the source design reserves green for the overall ring, and two
    // greens of different meaning on one screen read as one.
    statusDone: '#16325C',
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
    // The client's brand green, held identical in both schemes. White on it is
    // only 2.78:1, so it carries display type and decoration — never body text
    // or form controls, which sit on the light sheet below it. `brandInk`
    // reaches 5.4:1 against it and is what anything readable should use.
    brandSurface: '#4CAF50',
    // Gradient stops, light at the top and deepening downward. The deep end
    // sits behind the greeting, where it lifts white from 2.78:1 to 4.1:1.
    brandSurfaceTop: '#66BB6A',
    brandSurfaceDeep: '#388E3C',
    onBrandSurface: '#ffffff',
    brandInk: '#0B2E13',
    canopy: '#0F2A1E',
    leafAccent: '#2E5C3A',
    leafMuted: '#152018',
    statusPending: '#E8696B',
    // Lifted well off the light-scheme navy, which is all but invisible on black.
    statusDone: '#7FA3DA',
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

/**
 * Bottom padding screens add so their content clears the tab bar.
 *
 * Android only on the increase: the Material bar measures its height from the
 * label, so the larger tab labels grow it, while UITabBar's height is fixed by
 * the system and unaffected.
 */
export const BottomTabInset = Platform.select({ ios: 50, android: 92 }) ?? 0;
export const MaxContentWidth = 800;
export const TabletBreakpoint = 768;
