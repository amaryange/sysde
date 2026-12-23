import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ActionTile } from '@/components/action-tile';
import { LinearProgressBar } from '@/components/linear-progress-bar';
import { SectionHeading } from '@/components/section-heading';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { trainingBannerImage } from '@/constants/illustrations';
import { Spacing } from '@/constants/theme';
import {
  attendanceDayCount,
  drySchoolPhase,
  type DrySchoolPhase,
  evaluationOpensOn,
  findTrainingLot,
  findTrainingSession,
  getGroupPhoto,
  setGroupPhoto,
  type TrainingSession,
  trainingProgress,
} from '@/data/training';
import { useGroupPhotoCapture } from '@/hooks/use-group-photo-capture';
import { useTheme } from '@/hooks/use-theme';
import { formatFullDate, formatShortDate } from '@/lib/date';

function percentOf(done: number, total: number) {
  return total === 0 ? 0 : (done / total) * 100;
}

function phaseSummary(session: TrainingSession, phase: DrySchoolPhase): {
  icon: SymbolViewProps['name'];
  label: string;
  title: string;
  hint: string;
} {
  const opensOn = evaluationOpensOn(session);
  switch (phase.kind) {
    case 'upcoming':
      return {
        icon: { ios: 'calendar.badge.clock', android: 'event_upcoming' },
        label: 'À VENIR',
        title: `Débute le ${formatFullDate(phase.startsOn)}`,
        hint: 'La liste de présence s’ouvrira le premier jour.',
      };
    case 'attendance':
      return {
        icon: { ios: 'person.badge.clock.fill', android: 'how_to_reg' },
        label: 'PÉRIODE DE PRÉSENCE',
        title: `Jour ${phase.day} sur ${attendanceDayCount(session)}`,
        hint: `Évaluation à partir du ${formatFullDate(opensOn)}.`,
      };
    case 'evaluation':
      return {
        icon: { ios: 'checkmark.seal.fill', android: 'verified' },
        label: 'ÉVALUATION OUVERTE',
        title: `${attendanceDayCount(session)} jours de présence terminés`,
        hint: `Évaluation ouverte depuis le ${formatFullDate(opensOn)}.`,
      };
  }
}

export default function DrySchoolScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const sessionId = sessionParam ?? '';
  const session = findTrainingSession(sessionId);
  const lot = findTrainingLot(session?.lotId);
  const [progress, setProgress] = useState(() => trainingProgress(sessionId));
  const [groupPhoto, setGroupPhotoState] = useState(() => getGroupPhoto(sessionId));
  // Called before the early return below: hooks cannot follow it.
  const camera = useGroupPhotoCapture({
    photo: groupPhoto,
    onCapture: (photo) => {
      setGroupPhoto(sessionId, photo);
      setGroupPhotoState(photo);
    },
  });

  useFocusEffect(useCallback(() => {
    setProgress(trainingProgress(sessionId));
  }, [sessionId]));

  if (!session) {
    return (
      <TrainingPage eyebrow="ÉCOLE SÈCHE" title="Session introuvable">
        <ThemedText themeColor="textSecondary">Cette session n’est pas disponible.</ThemedText>
      </TrainingPage>
    );
  }

  const phase = drySchoolPhase(session);
  const summary = phaseSummary(session, phase);
  const params = { session: session.id };

  return (
    <TrainingPage eyebrow="ÉCOLE SÈCHE" title={session.name} hint={lot?.name} image={trainingBannerImage(session.kind)}>
      <SectionHeading title="Où en est la formation" />
      <View style={[styles.summary, { backgroundColor: theme.background, borderColor: theme.backgroundSelected }]}>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryIcon, { backgroundColor: `${theme.primary}17` }]}>
            <SymbolView name={summary.icon} size={23} tintColor={theme.primary} />
          </View>
          <View style={styles.summaryCopy}>
            <ThemedText type="smallBold" themeColor="primary" style={styles.summaryLabel}>{summary.label}</ThemedText>
            <ThemedText style={styles.summaryTitle}>{summary.title}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">{summary.hint}</ThemedText>
          </View>
        </View>
        {phase.kind === 'attendance' && (
          <LinearProgressBar
            progress={percentOf(phase.day, attendanceDayCount(session))}
            color={theme.primary}
            trackColor={theme.backgroundSelected}
          />
        )}
      </View>

      <SectionHeading title="Actions" hint={`${progress.total} participants`} />
      <View style={styles.actionsRow}>
        <ActionTile
          title="Liste de présence"
          meta={phase.kind === 'upcoming'
            ? `Dès le ${formatShortDate(phase.startsOn)}`
            : phase.kind === 'attendance'
              ? `${progress.present} / ${progress.total} présents aujourd’hui`
              : `${attendanceDayCount(session)} jours à consulter`}
          progress={phase.kind === 'attendance' ? percentOf(progress.present, progress.total) : undefined}
          icon={{ ios: 'person.3.fill', android: 'groups' }}
          disabled={phase.kind === 'upcoming'}
          onPress={() => router.push({ pathname: '/activities/formation/participants', params })}
        />
        <ActionTile
          title="Évaluation"
          meta={phase.kind === 'evaluation'
            ? `${progress.evaluated} / ${progress.total} évalués`
            : `Dès le ${formatShortDate(evaluationOpensOn(session))}`}
          progress={phase.kind === 'evaluation' ? percentOf(progress.evaluated, progress.total) : undefined}
          icon={{ ios: 'graduationcap.fill', android: 'school' }}
          disabled={phase.kind !== 'evaluation'}
          onPress={() => router.push({ pathname: '/activities/formation/evaluation', params })}
        />
      </View>
      {session.kind === 'initial' && (
        <View style={styles.actionsRow}>
          <ActionTile
            title="Rapport"
            meta="Consulter le rapport de session"
            icon={{ ios: 'list.clipboard.fill', android: 'assignment' }}
            onPress={() => router.push({ pathname: '/activities/formation/report', params })}
          />
          <ActionTile
            title="Photo du groupe"
            meta={phase.kind === 'upcoming'
              ? `Dès le ${formatShortDate(phase.startsOn)}`
              : groupPhoto
                ? `Prise le ${formatShortDate(groupPhoto.takenAt)}`
                : 'Facultatif · à prendre'}
            icon={{ ios: 'camera.fill', android: 'photo_camera' }}
            // No group to photograph before the first day.
            disabled={phase.kind === 'upcoming' || camera.isRequesting}
            onPress={camera.open}
          />
        </View>
      )}
      {camera.modal}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  summary: { borderRadius: 20, borderWidth: 1, padding: Spacing.three, gap: Spacing.three },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  summaryIcon: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: Spacing.half },
  summaryLabel: { fontSize: 11, lineHeight: 16, letterSpacing: 0.7 },
  summaryTitle: { fontSize: 19, lineHeight: 26, fontWeight: '700' },
  actionsRow: { flexDirection: 'row', gap: Spacing.three },
});
