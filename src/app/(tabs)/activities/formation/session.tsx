import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ActionTile } from '@/components/action-tile';
import { SectionHeading } from '@/components/section-heading';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { trainingBannerImage } from '@/constants/illustrations';
import { Spacing } from '@/constants/theme';
import { findRecyclingGroup } from '@/data/recycling';
import {
  attendanceDayCount,
  drySchoolPhase,
  evaluationOpensOn,
  type DrySchoolPhase,
  findTrainingLot,
  findTrainingSession,
  isEvaluationOpen,
  type TrainingSession,
  trainingKindLabel,
  trainingProgress,
} from '@/data/training';
import { useTheme } from '@/hooks/use-theme';
import { formatDateRange, formatShortDate, parseCalendarDate } from '@/lib/date';

function percentOf(done: number, total: number) {
  return total === 0 ? 0 : (done / total) * 100;
}

function drySchoolMeta(session: TrainingSession, phase: DrySchoolPhase) {
  switch (phase.kind) {
    case 'upcoming':
      return `Débute le ${formatShortDate(phase.startsOn)}`;
    case 'attendance':
      return `Présence · jour ${phase.day} / ${attendanceDayCount(session)}`;
    case 'evaluation':
      return 'Évaluation ouverte';
  }
}

export default function TrainingSessionScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const sessionId = sessionParam ?? '';
  const session = findTrainingSession(sessionId);
  const lot = findTrainingLot(session?.lotId);
  // A recycling belongs to a group: it names the session better than the lot.
  const recycling = findRecyclingGroup(session?.groupId);
  const scopeLabel = recycling ? `${recycling.group.name} · ${recycling.section.name}` : lot?.name;
  const [progress, setProgress] = useState(() => trainingProgress(sessionId));
  const phase = session ? drySchoolPhase(session) : undefined;

  useFocusEffect(useCallback(() => {
    setProgress(trainingProgress(sessionId));
  }, [sessionId]));

  return (
    <TrainingPage
      eyebrow={session ? trainingKindLabel(session.kind).toUpperCase() : 'FORMATION À LA SAIGNÉE'}
      title={session?.name ?? 'Session introuvable'}
      hint={scopeLabel}
      image={trainingBannerImage(session?.kind)}>
      {session && phase ? (
        <>
          <SectionHeading title="La session en bref" />
          <View style={[styles.summary, { backgroundColor: theme.background, borderColor: theme.backgroundSelected }]}>
            {/* One row: the type is already the banner's eyebrow, so the card
                keeps only the dates and the lot. */}
            <View style={[styles.dateIcon, { backgroundColor: `${theme.primary}17` }]}>
              <SymbolView name={{ ios: 'calendar', android: 'event' }} size={20} tintColor={theme.primary} />
            </View>
            <View style={styles.dateCopy}>
              <ThemedText type="smallBold" themeColor="primary" style={styles.detailLabel}>DATE DE FORMATION</ThemedText>
              <ThemedText style={styles.dateValue}>
                {formatDateRange(parseCalendarDate(session.startDate), parseCalendarDate(session.endDate))}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {`${attendanceDayCount(session)} jours${scopeLabel ? ` · ${scopeLabel}` : ''}`}
              </ThemedText>
            </View>
          </View>

          {session.kind === 'recycling' ? (
            <RecyclingActions session={session} phase={phase} progress={progress} />
          ) : (
            <>
              <SectionHeading title="Écoles" hint={`${progress.total} participants`} />
              <View style={styles.actionsRow}>
                <ActionTile
                  title="École sèche"
                  meta={drySchoolMeta(session, phase)}
                  progress={phase.kind === 'evaluation'
                    ? percentOf(progress.evaluated, progress.total)
                    : percentOf(progress.day, attendanceDayCount(session))}
                  icon={{ ios: 'sun.max.fill', android: 'wb_sunny' }}
                  onPress={() => router.push({ pathname: '/activities/formation/dry-school', params: { session: session.id } })}
                />
                <ActionTile
                  title="École verte"
                  meta="Bientôt disponible"
                  icon={{ ios: 'leaf.fill', android: 'eco' }}
                  disabled
                />
              </View>
            </>
          )}
        </>
      ) : (
        <ThemedText themeColor="textSecondary">Cette session n’est pas disponible.</ThemedText>
      )}
    </TrainingPage>
  );
}

/**
 * A recycling has no schools: the agent takes the saigneurs' attendance over
 * its three days, evaluates those who came and writes the report.
 *
 * TODO(users): once accounts and roles exist, show the evaluation only to the
 * users allowed to evaluate a recycling.
 */
function RecyclingActions({ session, phase, progress }: {
  session: TrainingSession;
  phase: DrySchoolPhase;
  progress: ReturnType<typeof trainingProgress>;
}) {
  const router = useRouter();
  const days = attendanceDayCount(session);
  // Greyed until the date allows it and at least one saigneur is marked
  // present: only the present are evaluated, so there is nobody to open it for.
  const evaluationReady = isEvaluationOpen(session) && progress.evaluable > 0;
  const params = { session: session.id };

  return (
    <>
      <SectionHeading title="Actions" hint={`${progress.total} saigneurs`} />
      <View style={styles.actionsRow}>
        <ActionTile
          title="Liste de présence"
          meta={phase.kind === 'upcoming'
            ? `Dès le ${formatShortDate(phase.startsOn)}`
            : phase.kind === 'attendance'
              ? `Jour ${phase.day} / ${days} · ${progress.present} / ${progress.total} présents`
              : `${days} jours de présence à consulter`}
          progress={phase.kind === 'attendance' ? percentOf(progress.present, progress.total) : undefined}
          icon={{ ios: 'person.3.fill', android: 'groups' }}
          disabled={phase.kind === 'upcoming'}
          onPress={() => router.push({ pathname: '/activities/formation/participants', params })}
        />
        <ActionTile
          title="Évaluation"
          meta={!isEvaluationOpen(session)
            ? `Dès le ${formatShortDate(evaluationOpensOn(session))}`
            : progress.evaluable === 0
              ? 'Marquez d’abord un présent'
              : `${progress.evaluated} / ${progress.evaluable} présents évalués`}
          progress={evaluationReady ? percentOf(progress.evaluated, progress.evaluable) : undefined}
          icon={{ ios: 'graduationcap.fill', android: 'school' }}
          disabled={!evaluationReady}
          onPress={() => router.push({ pathname: '/activities/formation/evaluation', params })}
        />
      </View>
      <View style={styles.actionsRow}>
        <ActionTile
          title="Rapport"
          meta="Consulter le rapport de session"
          icon={{ ios: 'list.clipboard.fill', android: 'assignment' }}
          onPress={() => router.push({ pathname: '/activities/formation/report', params })}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  summary: { borderRadius: 18, borderWidth: 1, paddingVertical: Spacing.two + Spacing.one, paddingHorizontal: Spacing.three, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  dateIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  dateCopy: { flex: 1, gap: Spacing.half },
  dateValue: { fontSize: 16, lineHeight: 22, fontWeight: '700' },
  detailLabel: { fontSize: 11, lineHeight: 16, letterSpacing: 0.7 },
  actionsRow: { flexDirection: 'row', gap: Spacing.three },
});
