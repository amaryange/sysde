import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { CriterionRow } from '@/components/criterion-row';
import { LinearProgressBar } from '@/components/linear-progress-bar';
import { PlantationBanner } from '@/components/plantation-banner';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { findPlantationVisit } from '@/data/plantation-visits';
import {
  findWrittenControlParticipant,
  getWrittenControlAnswers,
  stageWrittenControlAnswers,
  WRITTEN_CONTROL_CRITERIA,
  type WrittenControlAnswers,
  type WrittenControlCriterionId,
  type WrittenControlResult,
} from '@/data/written-control-participants';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { riseIn } from '@/lib/motion';

type AnswersDraft = Partial<WrittenControlAnswers>;

export default function ParticipantControlScreen() {
  const router = useRouter();
  const theme = useTheme();
  const isTablet = useIsTablet();
  const params = useLocalSearchParams<{
    participant?: string;
    plantation?: string;
    section?: string;
  }>();
  const participant = findWrittenControlParticipant(params.participant);
  const { plantation, section } = findPlantationVisit(params.section, params.plantation);
  const [answers, setAnswers] = useState<AnswersDraft>(() =>
    params.participant ? (getWrittenControlAnswers(params.participant) ?? {}) : {},
  );

  const answeredCount = WRITTEN_CONTROL_CRITERIA.filter(
    (criterion) => answers[criterion.id],
  ).length;
  const progress = Math.round((answeredCount / WRITTEN_CONTROL_CRITERIA.length) * 100);
  const canSave = answeredCount === WRITTEN_CONTROL_CRITERIA.length && Boolean(participant);
  const plantationName = (plantation?.name ?? 'Plantation').replaceAll('_', ' ');

  function setAnswer(criterionId: WrittenControlCriterionId, value: WrittenControlResult) {
    setAnswers((current) => ({ ...current, [criterionId]: value }));
  }

  function openRecap() {
    if (!canSave || !participant) return;

    stageWrittenControlAnswers(participant.id, answers as WrittenControlAnswers);
    router.push({
      pathname: '/activities/plantation/visits/control-recap',
      params: {
        participant: participant.id,
        plantation: plantation?.id ?? '',
        section: section?.id ?? '',
      },
    });
  }

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      <PlantationBanner
        eyebrow="CONTRÔLE ÉCRIT"
        title={participant?.name ?? 'Participant'}
        hint={`${participant?.role ?? 'Rôle non renseigné'} · ${participant?.reference ?? 'Référence inconnue'}`}
        onBack={() => router.back()}
        scene="releve"
      />

      <View style={[styles.body, isTablet && styles.bodyTablet]}>
        <Animated.View entering={riseIn(60)} style={styles.contextRow}>
          <View style={[styles.contextIcon, { backgroundColor: theme.leafMuted }]}>
            <SymbolView
              name={{ ios: 'leaf.fill', android: 'eco' }}
              size={20}
              tintColor={theme.primary}
            />
          </View>
          <View style={styles.contextCopy}>
            <ThemedText type="smallBold" numberOfLines={1}>
              {plantationName}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {section?.shortName ?? 'Section non renseignée'}
            </ThemedText>
          </View>
          <ThemedText type="smallBold" style={{ color: theme.primary }}>
            {answeredCount}/{WRITTEN_CONTROL_CRITERIA.length}
          </ThemedText>
        </Animated.View>

        <Animated.View entering={riseIn(90)} style={styles.progressBlock}>
          <LinearProgressBar
            progress={progress}
            color={theme.primary}
            trackColor={theme.backgroundSelected}
            height={6}
          />
        </Animated.View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: BottomTabInset + Spacing.four },
          ]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHeading}>
            <ThemedText style={styles.sectionTitle}>Notes</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Renseignez chaque critère et l&apos;appréciation finale.
            </ThemedText>
          </View>

          <View style={styles.criteriaList}>
            {WRITTEN_CONTROL_CRITERIA.map((criterion, index) => (
              <Animated.View key={criterion.id} entering={riseIn(120 + index * 40)}>
                <CriterionRow
                  label={criterion.label}
                  goodLabel={criterion.goodLabel}
                  badLabel={criterion.badLabel}
                  value={answers[criterion.id]}
                  onChange={(value) => setAnswer(criterion.id, value)}
                />
              </Animated.View>
            ))}
          </View>

          <PrimaryButton label="Enregistrer" onPress={openRecap} disabled={!canSave} />
        </ScrollView>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.two,
    paddingTop: Spacing.three,
  },
  bodyTablet: { maxWidth: 760 },
  contextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  contextIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contextCopy: { flex: 1, minWidth: 0 },
  progressBlock: { paddingHorizontal: Spacing.four },
  scroll: { flex: 1, minHeight: 0 },
  scrollContent: { gap: Spacing.three, paddingHorizontal: Spacing.four, paddingTop: Spacing.two },
  sectionHeading: { gap: Spacing.one },
  sectionTitle: { fontSize: 21, lineHeight: 28, fontWeight: '800' },
  criteriaList: { gap: Spacing.two },
});
