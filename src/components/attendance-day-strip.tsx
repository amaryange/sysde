import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';
import { type AttendanceDay } from '@/data/training';
import { useTheme } from '@/hooks/use-theme';
import { formatDateBadge, formatLongDate } from '@/lib/date';

import { ThemedText } from './themed-text';

const DAY_CHIP_WIDTH = 64;

type AttendanceDayStripProps = {
  days: readonly AttendanceDay[];
  selectedDay: number;
  /** Last day that can be filled in; later days show but stay inert. */
  reachedDay: number;
  onSelectDay: (day: number) => void;
};

/**
 * Bleeds to the screen edges so the strip reads as scrollable; days not
 * reached yet stay visible for context but cannot be filled in ahead of time.
 */
export function AttendanceDayStrip({ days, selectedDay, reachedDay, onSelectDay }: AttendanceDayStripProps) {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.dayStrip}
      contentContainerStyle={styles.dayStripContent}
      contentOffset={{ x: Math.max(0, (selectedDay - 3) * (DAY_CHIP_WIDTH + Spacing.two)), y: 0 }}>
      {days.map((entry) => {
        const selected = entry.day === selectedDay;
        const reached = entry.day <= reachedDay;
        const badge = formatDateBadge(entry.date);
        return (
          <Pressable
            key={entry.day}
            onPress={() => onSelectDay(entry.day)}
            disabled={!reached}
            accessibilityRole="tab"
            accessibilityLabel={`Jour ${entry.day}, ${formatLongDate(entry.date)}`}
            accessibilityState={{ selected, disabled: !reached }}
            style={({ pressed }) => [
              styles.dayChip,
              {
                backgroundColor: selected ? theme.primary : theme.backgroundElement,
                opacity: reached ? (pressed ? 0.75 : 1) : 0.45,
              },
            ]}>
            <ThemedText type="smallBold" style={[styles.dayChipLabel, { color: selected ? theme.onPrimary : theme.textSecondary }]}>
              J{entry.day}
            </ThemedText>
            <ThemedText style={[styles.dayChipDate, { color: selected ? theme.onPrimary : theme.text }]}>
              {badge.day}
            </ThemedText>
            <ThemedText type="small" style={[styles.dayChipMonth, { color: selected ? theme.onPrimary : theme.textSecondary }]}>
              {badge.month}
            </ThemedText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  dayStrip: { marginHorizontal: -Spacing.four, flexGrow: 0 },
  dayStripContent: { paddingHorizontal: Spacing.four, gap: Spacing.two },
  dayChip: { width: DAY_CHIP_WIDTH, minHeight: 84, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.two },
  dayChipLabel: { fontSize: 12, lineHeight: 16 },
  dayChipDate: { fontSize: 22, lineHeight: 28, fontWeight: '800' },
  dayChipMonth: { fontSize: 12, lineHeight: 16 },
});
