import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/list-card';
import { SectionHeading } from '@/components/section-heading';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { trainingBannerImage } from '@/constants/illustrations';
import { Spacing } from '@/constants/theme';
import { findRecyclingGroup } from '@/data/recycling';
import { attendanceDayCount, currentRecyclingSession, drySchoolPhase, type TrainingSession } from '@/data/training';
import { formatDateRange, parseCalendarDate } from '@/lib/date';

function periodStatus(session: TrainingSession) {
  const phase = drySchoolPhase(session);
  if (phase.kind === 'upcoming') return 'À venir';
  if (phase.kind === 'attendance') return `En cours · jour ${phase.day} / ${attendanceDayCount(session)}`;
  return 'Terminé';
}

/** A group's recycling for the current year: it is held once a year. */
export default function RecyclingGroupScreen() {
  const router = useRouter();
  const { group: groupParam } = useLocalSearchParams<{ group?: string }>();
  const found = findRecyclingGroup(groupParam);
  const session = found ? currentRecyclingSession(found.group.id) : undefined;
  const year = new Date().getFullYear();

  return (
    <TrainingPage
      eyebrow="RECYCLAGE DES SAIGNEURS"
      title={found?.group.name ?? 'Groupe introuvable'}
      hint={found ? `${found.section.name} · ${found.monitor.name}` : undefined}
      image={trainingBannerImage('recycling')}>
      {found ? (
        <View style={styles.group}>
          <SectionHeading title={`Recyclage ${year}`} hint="1 par an · 3 jours" />
          {session ? (
            <ListCard
              title={session.name}
              subtitle={`${formatDateRange(parseCalendarDate(session.startDate), parseCalendarDate(session.endDate))} · ${periodStatus(session)}`}
              icon={{ ios: 'calendar', android: 'event' }}
              onPress={() => router.push({ pathname: '/activities/formation/session', params: { session: session.id } })}
            />
          ) : (
            <ThemedText type="small" themeColor="textSecondary">
              {`Aucun recyclage n’est programmé pour ce groupe en ${year}.`}
            </ThemedText>
          )}
        </View>
      ) : (
        <ThemedText themeColor="textSecondary">Ce groupe n’est pas disponible.</ThemedText>
      )}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
});
