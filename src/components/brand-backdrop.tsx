import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

const LOGO = require('@/assets/images/login-background.jpg');

/**
 * Brand gradient, lightest at the top and deepening downward.
 *
 * Drawn with react-native-svg rather than expo-linear-gradient so it needs no
 * extra dependency, and rather than `experimental_backgroundImage` so it does
 * not silently degrade to a flat fill where that style is unsupported.
 */
export function BrandGradient() {
  const theme = useTheme();

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        {/* y1=1 → y2=0 runs bottom to top, so offset 0 is the deep end. The
            light stop is held flat down to 0.62 so the shift only reads in the
            lower part of the screen. */}
        <LinearGradient id="brandSurface" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={theme.brandSurfaceDeep} />
          <Stop offset="0.34" stopColor={theme.brandSurface} />
          <Stop offset="0.62" stopColor={theme.brandSurfaceTop} />
          <Stop offset="1" stopColor={theme.brandSurfaceTop} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#brandSurface)" />
    </Svg>
  );
}

/** Intrinsic ratio of the artwork. Exported so callers can centre it on a line
 *  without re-deriving its height. */
export const BRAND_LOGO_RATIO = 1;

/**
 * The tapped-tree illustration held back to a watermark.
 *
 * The artwork is a JPEG on a white ground. Multiplied onto the green (see
 * `BRAND_WATERMARK_BLEND`), white
 * leaves the surface untouched, so only the drawing shows — no pale square —
 * without having to ship a transparent copy of the file.
 *
 * Positioning and motion are left to the caller — the login screen parallaxes
 * it as the sheet is dragged.
 */
export function BrandWatermark({ width }: { width: number }) {
  return (
    <Image
      source={LOGO}
      contentFit="contain"
      accessible={false}
      style={{ width, height: width / BRAND_LOGO_RATIO, opacity: 0.22 }}
    />
  );
}

/** Blend applied by the caller's positioning view, which sits directly over the
 *  gradient: blending there, against its own sibling, holds on both platforms. */
export const BRAND_WATERMARK_BLEND = 'multiply' as const;
