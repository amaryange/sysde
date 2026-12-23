import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { daysInMonth, formatLongDate, formatMonthYear } from '@/lib/date';

import { ThemedText } from './themed-text';

/** French weeks start on Monday. */
const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;
/** Past this, a number would no longer fit its cell on a phone. */
const MAX_FONT_SCALE = 1.6;
const MAX_DOTS = 3;
const RADIUS = 20;

export type DaySummary = {
  total: number;
  late: number;
};

type MonthCalendarProps = {
  /** Any date in the month to draw. */
  month: Date;
  today: Date;
  selected: Date;
  onSelect: (date: Date) => void;
  /** Activities per day of the month, keyed by day number. */
  summaries: ReadonlyMap<number, DaySummary>;
  /** The activity legend; off when the calendar only picks a date. */
  showLegend?: boolean;
};

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  );
}

function countLabel(summary: DaySummary | undefined) {
  if (!summary || summary.total === 0) return 'aucune activité';
  const total = summary.total === 1 ? '1 activité' : `${summary.total} activités`;
  return summary.late > 0 ? `${total}, dont ${summary.late} en retard` : total;
}

type DayCellProps = {
  date: Date;
  isToday: boolean;
  isSelected: boolean;
  isWeekend: boolean;
  summary: DaySummary | undefined;
  onSelect: (date: Date) => void;
};

function DayCell({ date, isToday, isSelected, isWeekend, summary, onSelect }: DayCellProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();

  const total = summary?.total ?? 0;
  const late = summary?.late ?? 0;
  const numberColor = isSelected
    ? theme.onPrimary
    : isToday
      ? theme.primary
      : isWeekend
        ? theme.textSecondary
        : theme.text;

  // Late entries come first so an overdue day still shows its warning when
  // there are more entries than dots.
  const dots = Array.from({ length: Math.min(total, MAX_DOTS) }, (_, index) =>
    index < late ? theme.statusLate : isSelected ? theme.onPrimary : theme.primary,
  );

  return (
    <Pressable
      onPress={() => onSelect(date)}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={`${formatLongDate(date)}${isToday ? ", aujourd'hui" : ''}, ${countLabel(summary)}`}
      style={({ pressed }) => [
        styles.cell,
        isTablet && styles.cellTablet,
        isSelected && { backgroundColor: theme.primary },
        !isSelected && isToday && { borderWidth: 2, borderColor: theme.primary },
        !isSelected && pressed && { backgroundColor: theme.backgroundSelected },
      ]}>
      <ThemedText
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        style={[
          styles.number,
          isTablet && styles.numberTablet,
          (isToday || isSelected) && styles.numberStrong,
          { color: numberColor },
        ]}>
        {date.getDate()}
      </ThemedText>

      <View style={styles.dots}>
        {dots.map((color, index) => (
          <View key={index} style={[styles.dot, { backgroundColor: color }]} />
        ))}
      </View>
    </Pressable>
  );
}

/**
 * A month grid, Monday first. Each day is a button announcing its date and how
 * many activities it holds; dots repeat that count for the eye, with overdue
 * ones drawn in amber.
 */
export function MonthCalendar({
  month,
  today,
  selected,
  onSelect,
  summaries,
  showLegend = true,
}: MonthCalendarProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const length = daysInMonth(month);
  // Sunday is 0 in JavaScript; shift so Monday opens the week.
  const offset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;

  const cells: (Date | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length }, (_, index) => new Date(year, monthIndex, index + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, index) =>
    cells.slice(index * 7, index * 7 + 7),
  );

  const isViewingToday = sameDay(selected, today);

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.header}>
        <ThemedText
          accessibilityRole="header"
          style={[styles.monthTitle, isTablet && styles.monthTitleTablet]}>
          {formatMonthYear(month)}
        </ThemedText>

        {!isViewingToday && (
          <Pressable
            onPress={() => onSelect(today)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Revenir à aujourd'hui"
            style={({ pressed }) => [
              styles.todayButton,
              { backgroundColor: `${theme.primary}1F`, opacity: pressed ? 0.7 : 1 },
            ]}>
            <ThemedText type="smallBold" themeColor="primary">
              Aujourd&apos;hui
            </ThemedText>
          </Pressable>
        )}
      </View>

      {/* Hidden from screen readers: every day already speaks its weekday. */}
      <View
        style={styles.week}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        {WEEKDAYS.map((letter, index) => (
          <ThemedText
            key={index}
            type="smallBold"
            themeColor="textSecondary"
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            style={styles.weekday}>
            {letter}
          </ThemedText>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.week}>
            {week.map((date, dayIndex) =>
              date ? (
                <DayCell
                  key={dayIndex}
                  date={date}
                  isToday={sameDay(date, today)}
                  isSelected={sameDay(date, selected)}
                  isWeekend={dayIndex >= 5}
                  summary={summaries.get(date.getDate())}
                  onSelect={onSelect}
                />
              ) : (
                <View key={dayIndex} style={styles.blank} />
              ),
            )}
          </View>
        ))}
      </View>

      {showLegend && (
        <View style={styles.legend} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: theme.primary }]} />
            <ThemedText type="small" themeColor="textSecondary">
              Activité prévue
            </ThemedText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: theme.statusLate }]} />
            <ThemedText type="small" themeColor="textSecondary">
              En retard
            </ThemedText>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.three,
    gap: Spacing.one,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    minHeight: 36,
    paddingHorizontal: Spacing.two,
  },
  monthTitle: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  monthTitleTablet: {
    fontSize: 20,
    lineHeight: 26,
  },
  todayButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: 999,
  },
  grid: {
    gap: Spacing.half,
  },
  week: {
    flexDirection: 'row',
    gap: Spacing.half,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
  },
  blank: {
    flex: 1,
  },
  cell: {
    flex: 1,
    // Compact, but kept at 44 — the iOS floor for a touch target. Cells are
    // wider than tall on every supported screen, so the target only gets
    // larger the other way.
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  cellTablet: {
    minHeight: 48,
    borderRadius: 14,
  },
  number: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  numberTablet: {
    fontSize: 17,
    lineHeight: 22,
  },
  numberStrong: {
    fontWeight: '800',
  },
  dots: {
    flexDirection: 'row',
    gap: 2,
    height: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.one,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
});
