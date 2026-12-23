import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { MonthCalendar, type DaySummary } from '@/components/month-calendar';
import { PlantationBanner } from '@/components/plantation-banner';
import { SectionHeading } from '@/components/section-heading';
import { TaskRow } from '@/components/task-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { dayKey, getMonthProgramme, type ProgrammeEntry } from '@/data/activity-programme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { formatLongDate, startOfToday } from '@/lib/date';
import { riseIn } from '@/lib/motion';

/** Caps the page on a wide tablet so the two columns stay a readable pair. */
const MAX_WIDTH = 1100;
const CALENDAR_WIDTH_TABLET = 400;

function activityCount(count: number) {
  if (count === 0) return 'Aucune activité';
  return count === 1 ? '1 activité' : `${count} activités`;
}

function EmptyDay() {
  const theme = useTheme();

  return (
    <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
      <SymbolView
        name={{ ios: 'calendar.badge.checkmark', android: 'event_available' }}
        size={28}
        tintColor={theme.primary}
      />
      <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
        Aucune activité prévue ce jour.
      </ThemedText>
    </View>
  );
}

type DayAgendaProps = {
  date: Date;
  entries: readonly ProgrammeEntry[];
  isToday: boolean;
  onOpen: (entry: ProgrammeEntry) => void;
};

function DayAgenda({ date, entries, isToday, onOpen }: DayAgendaProps) {
  // Only today has a "next" stop; on any other day nothing is underway.
  const nextIndex = isToday ? entries.findIndex((entry) => entry.status !== 'done') : -1;

  return (
    <View style={styles.agenda}>
      <SectionHeading
        title={`${formatLongDate(date)}${isToday ? " · aujourd'hui" : ''}`}
        hint={activityCount(entries.length)}
      />

      {/* Re-mounted per day so the list rises in again: the motion tells the
          eye the content below changed, not only the highlighted cell. */}
      <Animated.View key={dayKey(date)} entering={riseIn(0, 8)}>
        {entries.length > 0 ? (
          entries.map((entry, index) => (
            <TaskRow
              key={entry.id}
              date={entry.date}
              time={entry.time}
              title={entry.title}
              place={entry.place}
              kind={entry.kind}
              status={entry.status}
              isFirst={index === 0}
              isLast={index === entries.length - 1}
              isNext={index === nextIndex}
              onPress={() => onOpen(entry)}
            />
          ))
        ) : (
          <EmptyDay />
        )}
      </Animated.View>
    </View>
  );
}

export default function ProgrammeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const isTablet = useIsTablet();

  const today = startOfToday();
  const [selected, setSelected] = useState(today);

  const entries = getMonthProgramme(user?.role, today);
  const summaries = new Map<number, DaySummary>();
  for (const entry of entries) {
    const day = entry.date.getDate();
    const summary = summaries.get(day) ?? { total: 0, late: 0 };
    summary.total += 1;
    if (entry.status === 'late') summary.late += 1;
    summaries.set(day, summary);
  }

  const selectedKey = dayKey(selected);
  const dayEntries = entries.filter((entry) => dayKey(entry.date) === selectedKey);

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: BottomTabInset + Spacing.four }]}
        showsVerticalScrollIndicator={false}>
        <PlantationBanner
          eyebrow="ACTIVITÉS"
          title="Programme d'activités"
          hint={`${activityCount(entries.length)} ce mois-ci`}
          onBack={() => router.back()}
          scene="plantation"
        />

        <View style={[styles.body, isTablet && styles.bodyTablet]}>
          <Animated.View entering={riseIn(90)} style={isTablet && styles.calendarColumn}>
            <MonthCalendar
              month={today}
              today={today}
              selected={selected}
              onSelect={setSelected}
              summaries={summaries}
            />
          </Animated.View>

          <Animated.View entering={riseIn(180)} style={isTablet && styles.agendaColumn}>
            <DayAgenda
              date={selected}
              entries={dayEntries}
              isToday={selectedKey === dayKey(today)}
              onOpen={(entry) => router.push(entry.route)}
            />
          </Animated.View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: Spacing.four,
  },
  body: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
  },
  bodyTablet: {
    // Side by side on a tablet: the day's list sits next to the month, so a
    // tap never pushes its answer below the fold.
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  calendarColumn: {
    // Held to a compact width: past this the cells only grow emptier.
    width: CALENDAR_WIDTH_TABLET,
  },
  agendaColumn: {
    flex: 1,
  },
  agenda: {
    gap: Spacing.three,
  },
  empty: {
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.four,
    paddingVertical: Spacing.five,
    paddingHorizontal: Spacing.four,
  },
  emptyText: {
    textAlign: 'center',
  },
});
