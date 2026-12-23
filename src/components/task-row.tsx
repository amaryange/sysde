import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDateBadge, formatLongDate } from '@/lib/date';

import { ThemedText } from './themed-text';

export type TaskKind = 'formation' | 'rencontre' | 'visite';
export type TaskStatus = 'todo' | 'late' | 'done';

const NODE_SIZE = 14;
/** Drops the node onto the centre of the first text line beside it. */
const NODE_TOP = 3;
const RAIL_WIDTH = 18;
const CONNECTOR_WIDTH = 2;
const DATE_WIDTH = 52;

const KIND_ICONS: Record<TaskKind, SymbolViewProps['name']> = {
  formation: { ios: 'books.vertical.fill', android: 'library_books' },
  rencontre: { ios: 'person.2.circle.fill', android: 'groups' },
  visite: { ios: 'doc.text.fill', android: 'description' },
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'À faire',
  late: 'En retard',
  done: 'Terminé',
};

type TaskRowProps = {
  date: Date;
  /**
   * `08:30`. Shown in place of the date badge, for a list that is already one
   * day, where repeating the date on every row would say nothing.
   */
  time?: string;
  title: string;
  place: string;
  kind: TaskKind;
  status: TaskStatus;
  /** Trim the rail so it starts and ends on a node rather than in mid-air. */
  isFirst?: boolean;
  isLast?: boolean;
  /** The first thing still outstanding — the row that answers "what now?". */
  isNext?: boolean;
  onPress?: () => void;
};

/**
 * One stop on the day's timeline. Rows carry their own bottom padding and no
 * gap, so the connector between two nodes stays unbroken.
 */
export function TaskRow({
  date,
  time,
  title,
  place,
  kind,
  status,
  isFirst,
  isLast,
  isNext,
  onPress,
}: TaskRowProps) {
  const theme = useTheme();

  const isDone = status === 'done';
  const isLate = status === 'late';
  const lineColor = theme.backgroundSelected;
  const accent = isLate ? theme.statusLate : theme.primary;

  // Only the two rows that carry information get a chip. Tagging every row
  // "À faire" would bury the one that is actually overdue.
  const chipColor = isLate ? theme.statusLate : theme.primary;
  const chipLabel = isLate ? STATUS_LABELS.late : isNext ? 'À suivre' : null;
  const badge = formatDateBadge(date);

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${formatLongDate(date)}${time ? ` à ${time}` : ''}, ${title}, ${place}, ${STATUS_LABELS[status]}`}
      style={({ pressed }) => [styles.row, pressed && onPress && styles.pressed]}>
      <View style={styles.date}>
        {time ? (
          <ThemedText type="smallBold" themeColor={isDone ? 'textSecondary' : 'text'}>
            {time}
          </ThemedText>
        ) : (
          <>
            <ThemedText
              type="smallBold"
              themeColor={isDone ? 'textSecondary' : 'text'}
              style={styles.dateDay}>
              {badge.day}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.dateMonth}>
              {badge.month}
            </ThemedText>
          </>
        )}
      </View>

      <View style={styles.rail}>
        <View
          style={[
            styles.connector,
            styles.connectorTop,
            { backgroundColor: isFirst ? 'transparent' : lineColor },
          ]}
        />

        <View
          style={[
            styles.node,
            isDone || isLate
              ? { backgroundColor: isDone ? theme.primary : theme.statusLate }
              : {
                  backgroundColor: theme.background,
                  borderWidth: 2,
                  borderColor: isNext ? accent : lineColor,
                },
          ]}
        />

        <View
          style={[
            styles.connector,
            styles.connectorFill,
            { backgroundColor: isLast ? 'transparent' : lineColor },
          ]}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <ThemedText
            type="smallBold"
            numberOfLines={2}
            themeColor={isDone ? 'textSecondary' : 'text'}
            style={[styles.title, isDone && styles.titleDone]}>
            {title}
          </ThemedText>

          {chipLabel && (
            <View style={[styles.chip, { backgroundColor: `${chipColor}1F` }]}>
              <ThemedText type="small" style={[styles.chipLabel, { color: chipColor }]}>
                {chipLabel}
              </ThemedText>
            </View>
          )}
        </View>

        <View style={styles.meta}>
          <SymbolView name={KIND_ICONS[kind]} size={13} tintColor={theme.textSecondary} />
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.place}>
            {place}
          </ThemedText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    // Stretch so the rail spans the padding too, keeping the line continuous
    // from one node to the next.
    alignItems: 'stretch',
    gap: Spacing.three,
    paddingBottom: Spacing.four,
  },
  pressed: {
    opacity: 0.6,
  },
  date: {
    width: DATE_WIDTH,
  },
  dateDay: {
    fontSize: 15,
    lineHeight: 20,
  },
  dateMonth: {
    fontSize: 12,
    lineHeight: 16,
  },
  rail: {
    width: RAIL_WIDTH,
    alignItems: 'center',
  },
  connector: {
    width: CONNECTOR_WIDTH,
  },
  connectorTop: {
    height: NODE_TOP,
  },
  connectorFill: {
    flex: 1,
  },
  node: {
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderRadius: NODE_SIZE / 2,
  },
  body: {
    flex: 1,
    gap: Spacing.half,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  title: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
  },
  titleDone: {
    // Struck rather than faded: the agent still has to read what they covered.
    textDecorationLine: 'line-through',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  place: {
    flex: 1,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  chipLabel: {
    fontWeight: '700',
    fontSize: 12,
  },
});
