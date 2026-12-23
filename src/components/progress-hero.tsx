import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

import { BrandWash } from './brand-wash';
import { ProgressRing } from './progress-ring';
import { ThemedText } from './themed-text';

/** Share of the viewport the dial takes, and the ceiling past which it stops
 *  growing and just sits in more white space. */
const RING_RATIO = 0.36;
const RING_MAX = 220;

function Counter({
  label,
  value,
  color,
  isTablet,
  wide,
}: {
  label: string;
  value: number;
  color: string;
  isTablet: boolean;
  /** Share the row evenly instead of hugging its content. */
  wide: boolean;
}) {
  return (
    <View style={[styles.counter, wide && styles.counterWide]}>
      <View style={[styles.accent, { backgroundColor: color }]} />
      <View style={styles.counterText}>
        <ThemedText style={[styles.counterValue, isTablet && styles.counterValueTablet]}>
          {value}
        </ThemedText>
        <ThemedText
          type="smallBold"
          themeColor="textSecondary"
          numberOfLines={1}
          style={styles.counterLabel}>
          {label}
        </ThemedText>
      </View>
    </View>
  );
}

type ProgressHeroProps = {
  percent: number;
  pending: number;
  done: number;
};

export function ProgressHero({ percent, pending, done }: ProgressHeroProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const { width } = useWindowDimensions();

  const size = Math.min(Math.round(width * RING_RATIO), RING_MAX);
  const total = pending + done;

  return (
    <View style={styles.root}>
      {/* Spans the whole section edge to edge, and fades out before the filter
          strip below so the dense hairline zone stays on a clean background. */}
      <BrandWash />

      <View style={styles.inner}>
        {/* The dial is decoration to a screen reader — the figure is announced
            once here rather than as three loose fragments. */}
        <View
          accessible
          accessibilityLabel={`${percent} pour cent des ${total} activités effectuées`}>
          <ProgressRing
            animated
            progress={percent}
            size={size}
            strokeWidth={Math.round(size * 0.075)}
            color={theme.primary}
            trackColor={theme.backgroundSelected}>
            <ThemedText
              style={[
                styles.value,
                { fontSize: Math.round(size * 0.28), lineHeight: Math.round(size * 0.32) },
              ]}>
              {percent}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              % effectués
            </ThemedText>
          </ProgressRing>
        </View>

        <View style={styles.counters}>
          {/* Ties the two counters to the dial: 10 of 27 is the 37 % beside it. */}
          <ThemedText type="small" themeColor="textSecondary">
            {total} activités au total
          </ThemedText>

          {/* Side by side once there is width for it — stacked, they left the
              whole right half of a tablet empty. */}
          <View style={[styles.counterList, isTablet && styles.counterListWide]}>
            <Counter
              label="Non traités"
              value={pending}
              color={theme.textSecondary}
              isTablet={isTablet}
              wide={isTablet}
            />
            <Counter
              label="Traités"
              value={done}
              color={theme.primary}
              isTablet={isTablet}
              wide={isTablet}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Bare and full-width so the wash behind it reaches both screen edges. All
  // the insetting happens on `inner`.
  root: {
    width: '100%',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    paddingHorizontal: Spacing.four,
    // Room for the wash to read as a zone rather than a stripe behind the dial.
    paddingTop: Spacing.four,
    paddingBottom: Spacing.five,
  },
  value: {
    fontWeight: '700',
  },
  counters: {
    flex: 1,
    gap: Spacing.four,
  },
  counterList: {
    gap: Spacing.four,
  },
  counterListWide: {
    flexDirection: 'row',
    gap: Spacing.four,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: Spacing.three,
  },
  counterWide: {
    flex: 1,
  },
  accent: {
    width: 4,
    borderRadius: 2,
  },
  counterText: {
    flex: 1,
  },
  counterValue: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
  },
  counterValueTablet: {
    fontSize: 40,
    lineHeight: 46,
  },
  counterLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
});
