import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

/**
 * Tint at the top edge, and roughly the ceiling for it: at 0.22 the wash under
 * the topmost secondary-grey text sits near 4.5:1, which is where WCAG puts the
 * floor for text that size. Pushing further starts costing legibility on
 * "27 activités au total" and the counter labels.
 */
const TOP_OPACITY = 0.22;
/** Holds colour through the middle instead of falling off linearly, so the
 *  wash reads as present rather than as a fringe under the header. */
const MID_OPACITY = 0.15;

/**
 * A soft brand tint fading to nothing, meant to sit behind one block.
 *
 * Built from `primary` at partial opacity rather than from a pair of solid
 * colours: the page background shows through, so the wash lands correctly in
 * both schemes — mint over white, deep green over black — with no second set of
 * stops to maintain.
 */
export function BrandWash() {
  const theme = useTheme();

  // Unique per instance, and stripped of the colons React's `useId` embeds,
  // which would break the `url(#…)` lookup.
  const gradientId = `brand-wash-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={theme.primary} stopOpacity={TOP_OPACITY} />
          <Stop offset="0.5" stopColor={theme.primary} stopOpacity={MID_OPACITY} />
          <Stop offset="1" stopColor={theme.primary} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradientId})`} />
    </Svg>
  );
}
