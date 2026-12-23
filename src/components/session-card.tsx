import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { Spacing } from '@/constants/theme';
import { type TrainingSession } from '@/data/training';
import { useTheme } from '@/hooks/use-theme';
import { formatDateBadge, formatFullDate, formatShortDate, parseCalendarDate } from '@/lib/date';

import { ThemedText } from './themed-text';

const STATUS = {
  pending: {
    label: 'Formation à faire',
    icon: { ios: 'clock', android: 'schedule' },
  },
  done: {
    label: 'Formation réalisée',
    icon: { ios: 'checkmark.circle.fill', android: 'check_circle' },
  },
} as const;

type SessionCardProps = {
  session: TrainingSession;
  onPress: (event: GestureResponderEvent) => void;
};

/**
 * A training session as a dated entry: the start day stacked as a calendar
 * badge, so a column of them scans by date before anything is read, then the
 * name, the end date and where the session stands.
 */
export function SessionCard({ session, onPress }: SessionCardProps) {
  const theme = useTheme();
  const start = formatDateBadge(parseCalendarDate(session.startDate));
  const end = parseCalendarDate(session.endDate);
  // The short form is what is shown; the spoken label keeps the full one.
  const endDate = formatShortDate(end);
  const status = STATUS[session.status];
  const statusColor = session.status === 'done' ? theme.primary : theme.statusPending;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${session.name}, débute le ${start.day} ${start.month}, date de fin ${formatFullDate(end)}. ${status.label}`}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.pressed,
      ]}>
      <View style={styles.badge}>
        <ThemedText style={styles.day}>{start.day}</ThemedText>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.month}>
          {start.month}
        </ThemedText>
      </View>

      <View style={[styles.rule, { backgroundColor: statusColor }]} />

      <View style={styles.textBlock}>
        {/* One line each, so every card is the same height whatever its data:
            a list of dated entries reads as a column only if the rows align. */}
        <ThemedText type="smallBold" numberOfLines={1} style={styles.title}>
          {session.name}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
          Date fin : {endDate}
        </ThemedText>
        <View style={styles.status}>
          <SymbolView name={status.icon} size={15} tintColor={statusColor} />
          <ThemedText type="smallBold" numberOfLines={1} style={{ color: statusColor }}>
            {status.label}
          </ThemedText>
        </View>
      </View>

      <SymbolView
        name={{ ios: 'chevron.right', android: 'chevron_right' }}
        size={16}
        tintColor={theme.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Spacing.four,
    paddingVertical: Spacing.three,
    paddingLeft: Spacing.three,
    paddingRight: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  badge: {
    // Fixed so the rules line up down the list whatever the day's digit count.
    width: 52,
    alignItems: 'center',
  },
  day: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
  },
  month: {
    fontSize: 14,
    lineHeight: 18,
  },
  // Coloured by status, so the two tabs' cards differ at a glance even when
  // seen side by side in a screenshot or a scroll.
  rule: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: 2,
  },
  textBlock: {
    flex: 1,
    gap: Spacing.half,
  },
  title: {
    fontSize: 17,
    lineHeight: 22,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    marginTop: Spacing.half,
  },
});
