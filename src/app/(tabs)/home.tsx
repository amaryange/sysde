import { useRouter, type Href } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { FilterStrip } from '@/components/filter-strip';
import { GreetingHeader } from '@/components/greeting-header';
import { ProgressHero } from '@/components/progress-hero';
import { SectionHeading } from '@/components/section-heading';
import { StatusLine } from '@/components/status-line';
import { LinearProgressBar } from '@/components/linear-progress-bar';
import { TaskRow, type TaskKind, type TaskStatus } from '@/components/task-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing, type ThemeColor } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { canAccessTraining, hasTrainingAccess, type TrainingActivity } from '@/lib/training-permissions';
import { hasMeetingAccess } from '@/lib/meeting-permissions';
import { canAccessPlantation, hasPlantationAccess, type PlantationActivity } from '@/lib/plantation-permissions';
import { useTheme } from '@/hooks/use-theme';
import { parseCalendarDate, startOfToday } from '@/lib/date';
import { riseIn } from '@/lib/motion';

const OVERALL_PERCENT = 37;
const PENDING_COUNT = 17;
const DONE_COUNT = 10;

/** Stands in for the round trip until there is a data layer to await. */
const REFRESH_DELAY = 900;

const SECTIONS = [
  {
    key: 'formations',
    label: 'Formations',
    icon: { ios: 'books.vertical.fill', android: 'library_books' },
    route: '/activities/formation',
  },
  {
    key: 'rencontres',
    label: 'Rencontres',
    icon: { ios: 'person.2.circle.fill', android: 'groups' },
    route: '/activities/rencontre',
  },
  {
    key: 'visites',
    label: 'Visites',
    icon: { ios: 'doc.text.fill', android: 'description' },
    route: '/activities/plantation',
  },
] as const satisfies readonly {
  key: string;
  label: string;
  icon: SymbolViewProps['name'];
  route: Href;
}[];

type SectionKey = (typeof SECTIONS)[number]['key'];

const STATUS_META = [
  { label: 'EN ATTENTE', colorKey: 'statusPending', badge: true },
  { label: 'TERMINÉS', colorKey: 'statusDone', badge: false },
  { label: 'EN RETARD', colorKey: 'statusLate', badge: false },
] as const satisfies readonly {
  label: string;
  colorKey: ThemeColor;
  badge: boolean;
}[];

const STATUSES: Record<SectionKey, readonly { count: number; percent: number }[]> = {
  formations: [
    { count: 0, percent: 0 },
    { count: 5, percent: 56 },
    { count: 4, percent: 44 },
  ],
  rencontres: [
    { count: 2, percent: 20 },
    { count: 8, percent: 73 },
    { count: 1, percent: 9 },
  ],
  visites: [
    { count: 3, percent: 25 },
    { count: 6, percent: 50 },
    { count: 3, percent: 25 },
  ],
};

/** Shown for a tab whose module the role cannot open. */
const ZERO_STATUSES = STATUS_META.map(() => ({ count: 0, percent: 0 }));

/**
 * Listed in date order. A task without `date` falls on the current day; one
 * still outstanding from an earlier day carries its own `YYYY-MM-DD` and stays
 * on the list until it is done.
 */
const TASKS = [
  {
    id: 'formation-a',
    activity: 'initial',
    date: '2026-12-05',
    title: 'Formation à la saignée — groupe A',
    place: 'VILLAGE_ABOUDE',
    kind: 'formation',
    status: 'late',
    route: '/activities/formation',
  },
  {
    id: 'formation-b',
    activity: 'initial',
    title: 'Formation à la saignée — groupe B',
    place: 'VILLAGE_KOUASSIKRO',
    kind: 'formation',
    status: 'done',
    route: '/activities/formation',
  },
  {
    id: 'visite-ravin',
    plantationActivity: 'visits',
    title: 'Visite de plantation Ravin',
    place: 'VILLAGE_MODELIS_GIS',
    kind: 'visite',
    status: 'late',
    route: '/activities/plantation/visits',
  },
  {
    id: 'rencontre-01',
    title: 'Rencontre technique — section 01',
    place: 'VILLAGE_MODELIS_GIS',
    kind: 'rencontre',
    status: 'todo',
    route: '/activities/rencontre',
  },
  {
    id: 'verger-blonde',
    plantationActivity: 'verger',
    title: 'Découverte du verger Blondé',
    place: 'VILLAGE_KOUASSIKRO',
    kind: 'visite',
    status: 'todo',
    route: '/activities/plantation/verger',
  },
  {
    id: 'formation-c',
    activity: 'initial',
    title: 'Formation à la saignée — groupe C',
    place: 'VILLAGE_ABOUDE',
    kind: 'formation',
    status: 'todo',
    route: '/activities/formation',
  },
] as const satisfies readonly {
  id: string;
  activity?: TrainingActivity;
  plantationActivity?: PlantationActivity;
  date?: string;
  title: string;
  place: string;
  kind: TaskKind;
  status: TaskStatus;
  route: Href;
}[];

function EmptyTasks() {
  const theme = useTheme();

  return (
    <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
      <SymbolView
        name={{ ios: 'checkmark.seal.fill', android: 'verified' }}
        size={28}
        tintColor={theme.primary}
      />
      <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
        Aucune tâche planifiée aujourd&apos;hui.
      </ThemedText>
    </View>
  );
}

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const tasks = TASKS.filter((task) => {
    if ('activity' in task) return canAccessTraining(user?.role, task.activity);
    if ('plantationActivity' in task) return canAccessPlantation(user?.role, task.plantationActivity);
    if (task.kind === 'rencontre') return hasMeetingAccess(user?.role);
    return true;
  });
  const canOpenSection = (key: SectionKey) => {
    if (key === 'formations') return hasTrainingAccess(user?.role);
    if (key === 'visites') return hasPlantationAccess(user?.role);
    return hasMeetingAccess(user?.role);
  };
  // The FS sees every tab, zeroed where the module is closed to them.
  const sections = SECTIONS.filter(
    (section) => user?.role === 'FS' || canOpenSection(section.key),
  );

  const [activeSection, setActiveSection] = useState<SectionKey>('formations');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // These screens live in the Activités tab. Without the anchor they would open
  // alone in its stack, and their back button would lead nowhere.
  function openInActivities(route: Href) {
    router.push(route, { withAnchor: true });
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    // Every figure on this screen is still a module constant, so there is
    // nothing to re-read yet — this wires the gesture up so the data layer only
    // has to replace the body.
    await new Promise((resolve) => setTimeout(resolve, REFRESH_DELAY));
    setIsRefreshing(false);
  }

  const activeMeta = sections.find((section) => section.key === activeSection) ?? sections[0];
  const canOpenActive = canOpenSection(activeMeta.key);
  const statuses = canOpenActive ? STATUSES[activeMeta.key] : ZERO_STATUSES;

  const doneTasks = tasks.filter((task) => task.status === 'done').length;
  const dayPercent = tasks.length > 0 ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const today = startOfToday();
  // The first thing still outstanding. -1 when the day is done, which simply
  // means no row gets the accent.
  const nextIndex = tasks.findIndex((task) => task.status !== 'done');

  return (
    <ThemedView style={styles.root}>
      <GreetingHeader name={user?.firstName ?? ''} />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: BottomTabInset + Spacing.four },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          // `tintColor` drives iOS, `colors` drives Android — neither platform
          // reads the other's prop, so both are needed to get the brand green.
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
            progressBackgroundColor={theme.background}
          />
        }>
        {/* The scroll container carries no horizontal padding: each section
            applies its own, which is what lets the washed and ruled blocks
            reach both screen edges. */}
        <Animated.View entering={riseIn()}>
          <ProgressHero percent={OVERALL_PERCENT} pending={PENDING_COUNT} done={DONE_COUNT} />
        </Animated.View>

        <Animated.View entering={riseIn(90)}>
          <FilterStrip options={sections} value={activeMeta.key} onChange={setActiveSection} />

          {STATUS_META.map((meta, index) => (
            <StatusLineBound
              key={meta.label}
              label={meta.label}
              colorKey={meta.colorKey}
              badge={meta.badge}
              count={statuses[index].count}
              percent={statuses[index].percent}
              showDivider={index < STATUS_META.length - 1}
              // No way in to a module the role cannot open: the row stays inert.
              onPress={canOpenActive ? () => openInActivities(activeMeta.route) : undefined}
            />
          ))}
        </Animated.View>

        <View style={styles.stack}>
          <Animated.View entering={riseIn(180)} style={[styles.column, styles.section]}>
            <SectionHeading
              title="Tâches du jour"
              hint={`${doneTasks} sur ${tasks.length} effectuées`}
            />

            {tasks.length > 0 ? (
              <>
                <LinearProgressBar
                  progress={dayPercent}
                  color={theme.primary}
                  trackColor={theme.backgroundSelected}
                  height={4}
                />

                {/* No gap between rows: the timeline connector has to run
                    unbroken from one node to the next. */}
                <View>
                  {tasks.map((task, index) => (
                    <TaskRow
                      key={task.id}
                      date={'date' in task ? parseCalendarDate(task.date) : today}
                      title={task.title}
                      place={task.place}
                      kind={task.kind}
                      status={task.status}
                      isFirst={index === 0}
                      isLast={index === tasks.length - 1}
                      isNext={index === nextIndex}
                      onPress={() => openInActivities(task.route)}
                    />
                  ))}
                </View>
              </>
            ) : (
              <EmptyTasks />
            )}
          </Animated.View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

/** Resolves the theme colour here so `STATUS_META` can stay a plain constant. */
function StatusLineBound({
  colorKey,
  ...rest
}: {
  label: string;
  colorKey: ThemeColor;
  badge: boolean;
  count: number;
  percent: number;
  showDivider: boolean;
  /** Left out for a module the role cannot open: the row is then inert. */
  onPress?: () => void;
}) {
  const theme = useTheme();

  return <StatusLine color={theme[colorKey]} {...rest} />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  // No top padding: the wash on the first block has to start flush against the
  // header, or a white band opens between the two greens. The block carries its
  // own inner padding, so the dial still breathes.
  content: {
    gap: Spacing.four,
  },
  /** Page padding for the sections that are not full-bleed. */
  section: {
    paddingHorizontal: Spacing.four,
  },
  stack: {
    gap: Spacing.four,
  },
  column: {
    gap: Spacing.three,
  },
  rows: {
    gap: Spacing.two,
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
