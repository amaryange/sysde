import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

import { ProgressRing } from './progress-ring';
import { ThemedText } from './themed-text';

const DIAL_SIZE = 48;
const DIAL_STROKE = 5;
const BADGE_SIZE = 10;

type StatusLineProps = {
  label: string;
  count: number;
  percent: number;
  color: string;
  /** Flags the row as needing attention, as a dot on the dial. */
  badge?: boolean;
  showDivider?: boolean;
  onPress?: () => void;
};

/**
 * A row on a plain background with a hairline beneath it — not a card. Stacking
 * three cards here would put three elevations in a list whose whole job is to
 * be scanned in one pass.
 */
export function StatusLine({
  label,
  count,
  percent,
  color,
  badge,
  showDivider = true,
  onPress,
}: StatusLineProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();

  return (
    <View>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={`${label} : ${count}, ${percent} pour cent`}
        style={({ pressed }) => [styles.row, pressed && onPress && styles.pressed]}>
        {/* Stretches to the height of the label/count pair beside it, which is
            what anchors the colour to the row. */}
        <View style={styles.leading}>
          <View style={[styles.accent, { backgroundColor: color }]} />
          <View style={styles.labels}>
            <ThemedText type="smallBold" numberOfLines={1} style={[styles.label, { color }]}>
              {label}
            </ThemedText>
            <ThemedText style={[styles.count, isTablet && styles.countTablet]}>{count}</ThemedText>
          </View>
        </View>

        <View>
          <ProgressRing
            animated
            progress={percent}
            size={DIAL_SIZE}
            strokeWidth={DIAL_STROKE}
            color={color}
            trackColor={theme.backgroundSelected}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.dialValue}>
              {percent}
            </ThemedText>
          </ProgressRing>

          {badge && (
            <View
              style={[
                styles.badge,
                { backgroundColor: theme.statusPending, borderColor: theme.background },
              ]}
            />
          )}
        </View>

        <ThemedText style={[styles.percent, isTablet && styles.percentTablet]}>
          {percent} %
        </ThemedText>

        {onPress && (
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right' }}
            size={18}
            tintColor={theme.textSecondary}
          />
        )}
      </Pressable>

      {showDivider && (
        <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
  },
  pressed: {
    opacity: 0.6,
  },
  leading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: Spacing.three,
  },
  accent: {
    width: 4,
    borderRadius: 2,
  },
  labels: {
    flex: 1,
    gap: Spacing.half,
  },
  label: {
    letterSpacing: 0.6,
  },
  count: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  countTablet: {
    fontSize: 28,
    lineHeight: 34,
  },
  dialValue: {
    fontWeight: '700',
    fontSize: 13,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    // Ringed in the page colour so the dot stays legible where it overlaps the
    // dial's track.
    borderWidth: 2,
  },
  percent: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
    // Fixed so the three chevrons line up regardless of digit count.
    minWidth: 58,
    textAlign: 'right',
  },
  percentTablet: {
    fontSize: 19,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
