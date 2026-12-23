import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CriteriaEvaluationForm, initialAnswers } from '@/components/criteria-evaluation-form';
import { PrimaryButton } from '@/components/primary-button';
import { StepIndicator } from '@/components/step-indicator';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { Spacing } from '@/constants/theme';
import {
  agreementCount,
  findPostControlMonitor,
  getControllerAppraisal,
  getMonitorAppraisal,
  getPostControlPresence,
  setControllerAppraisal,
  type PostControlAppraisal,
} from '@/data/post-control';
import {
  DRY_SCHOOL_CRITERIA,
  type DrySchoolAnswers,
  type DrySchoolCriterionId,
  type DrySchoolCriterionResult,
} from '@/data/training';
import { useTheme } from '@/hooks/use-theme';

const STEPS = ['Moniteur', 'Contrôleur', 'Comparaison'] as const;

/** "Bon" or "Mauvais" in its status colour; a dash when there is no grade. */
function Grade({ value }: { value?: DrySchoolCriterionResult }) {
  const theme = useTheme();
  if (!value) return <ThemedText type="smallBold" themeColor="textSecondary" style={styles.grade}>—</ThemedText>;
  const color = value === 'good' ? theme.primary : theme.statusPending;
  return (
    <View style={[styles.gradePill, { backgroundColor: `${color}1F` }]}>
      <ThemedText type="smallBold" style={[styles.grade, { color }]}>{value === 'good' ? 'Bon' : 'Mauvais'}</ThemedText>
    </View>
  );
}

function Note({ label, note }: { label: string; note?: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.note, { backgroundColor: theme.backgroundElement }]}>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.noteLabel}>{label}</ThemedText>
      <ThemedText type="small" themeColor={note ? undefined : 'textSecondary'}>{note || 'Aucune observation'}</ThemedText>
    </View>
  );
}

/** Step 1: the grades the monitor gave, read only. */
function MonitorStep({ appraisal, onNext }: { appraisal?: PostControlAppraisal; onNext: () => void }) {
  const theme = useTheme();
  const goodCount = appraisal ? DRY_SCHOOL_CRITERIA.filter((criterion) => appraisal.answers[criterion.id] === 'good').length : 0;

  return (
    <>
      <View style={styles.headingBlock}>
        <View style={styles.headingRow}>
          <ThemedText style={styles.heading}>Appréciations du moniteur</ThemedText>
          {appraisal && (
            <ThemedText type="smallBold" themeColor="primary">{goodCount}/{DRY_SCHOOL_CRITERIA.length} bons</ThemedText>
          )}
        </View>
        <ThemedText type="small" themeColor="textSecondary">Reçues lors du perfectionnement in situ.</ThemedText>
      </View>

      {appraisal ? (
        <>
          <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            {DRY_SCHOOL_CRITERIA.map((criterion, index) => (
              <View
                key={criterion.id}
                style={[styles.row, index > 0 && [styles.separator, { borderTopColor: theme.backgroundSelected }]]}>
                <ThemedText type="smallBold" style={styles.criterionLabel}>{criterion.label}</ThemedText>
                <Grade value={appraisal.answers[criterion.id]} />
              </View>
            ))}
          </View>
          <Note label="OBSERVATION DU MONITEUR" note={appraisal.note} />
        </>
      ) : (
        <View style={[styles.note, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="small" themeColor="textSecondary">
            Le moniteur n’a pas évalué ce saigneur lors du perfectionnement in situ.
          </ThemedText>
        </View>
      )}

      <PrimaryButton label="Donner mes appréciations" onPress={onNext} />
    </>
  );
}

/** Step 3: both sets of grades side by side, criterion by criterion. */
function ComparisonStep({
  monitor,
  controller,
  onEdit,
  onDone,
}: {
  monitor?: PostControlAppraisal;
  controller: PostControlAppraisal;
  onEdit: () => void;
  onDone: () => void;
}) {
  const theme = useTheme();

  return (
    <>
      <View style={styles.headingBlock}>
        <View style={styles.headingRow}>
          <ThemedText style={styles.heading}>Comparaison</ThemedText>
          {monitor && (
            <ThemedText type="smallBold" themeColor="primary">
              {agreementCount(monitor.answers, controller.answers)}/{DRY_SCHOOL_CRITERIA.length} concordants
            </ThemedText>
          )}
        </View>
        <ThemedText type="small" themeColor="textSecondary">Vos appréciations face à celles du moniteur.</ThemedText>
      </View>

      <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
        <View style={styles.row}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={[styles.criterionLabel, styles.columnLabel]}>CRITÈRE</ThemedText>
          <ThemedText type="smallBold" themeColor="textSecondary" style={[styles.column, styles.columnLabel]}>MONITEUR</ThemedText>
          <ThemedText type="smallBold" themeColor="textSecondary" style={[styles.column, styles.columnLabel]}>CONTRÔLEUR</ThemedText>
        </View>
        {DRY_SCHOOL_CRITERIA.map((criterion) => {
          const monitorValue = monitor?.answers[criterion.id];
          const differs = monitorValue !== undefined && monitorValue !== controller.answers[criterion.id];
          return (
            <View
              key={criterion.id}
              accessible
              accessibilityLabel={`${criterion.label} : moniteur ${monitorValue === 'good' ? 'bon' : monitorValue === 'bad' ? 'mauvais' : 'non évalué'}, contrôleur ${controller.answers[criterion.id] === 'good' ? 'bon' : 'mauvais'}${differs ? ', écart' : ''}`}
              style={[styles.row, styles.separator, { borderTopColor: theme.backgroundSelected }]}>
              <View style={styles.criterionLabel}>
                <ThemedText type="smallBold">{criterion.label}</ThemedText>
                {differs && <ThemedText type="small" style={[styles.gap, { color: theme.statusLate }]}>Écart</ThemedText>}
              </View>
              <View style={styles.column}><Grade value={monitorValue} /></View>
              <View style={styles.column}><Grade value={controller.answers[criterion.id]} /></View>
            </View>
          );
        })}
      </View>

      <Note label="OBSERVATION DU MONITEUR" note={monitor?.note} />
      <Note label="VOTRE OBSERVATION" note={controller.note} />

      <PrimaryButton label="Terminer" onPress={onDone} />
      <Pressable onPress={onEdit} hitSlop={8} accessibilityRole="button" style={styles.secondaryAction}>
        <ThemedText type="smallBold" themeColor="primary">Modifier mes appréciations</ThemedText>
      </Pressable>
    </>
  );
}

export default function PostControlEvaluateScreen() {
  const router = useRouter();
  const { monitor: monitorParam, saigneur: saigneurParam } = useLocalSearchParams<{ monitor?: string; saigneur?: string }>();
  const monitor = findPostControlMonitor(monitorParam);
  const saigneur = monitor?.saigneurs.find((person) => person.id === saigneurParam);
  const monitorAppraisal = monitor && saigneur ? getMonitorAppraisal(monitor, saigneur.id) : undefined;
  const existing = monitor && saigneur ? getControllerAppraisal(monitor.id, saigneur.id) : undefined;

  // The comparison reads what was saved, not the draft, so leaving step 2
  // without saving can never show unrecorded grades as the controller's.
  const [saved, setSaved] = useState(existing);
  // A saigneur already controlled opens on the comparison.
  const [step, setStep] = useState(existing ? 2 : 0);
  const [reachable, setReachable] = useState(existing ? 2 : 0);
  const [answers, setAnswers] = useState<DrySchoolAnswers>(() => initialAnswers(existing?.answers));
  const [note, setNote] = useState(existing?.note ?? '');

  function goTo(index: number) {
    setStep(index);
    setReachable((current) => Math.max(current, index));
  }

  function setAnswer(criterionId: DrySchoolCriterionId, value: DrySchoolCriterionResult) {
    setAnswers((current) => ({ ...current, [criterionId]: value }));
  }

  function save() {
    if (!monitor || !saigneur) return;
    const appraisal = { answers, note: note.trim() };
    setControllerAppraisal(monitor.id, saigneur.id, appraisal);
    setSaved(appraisal);
    goTo(2);
  }

  return (
    <TrainingPage eyebrow="CONTRÔLE POST-PERFECTIONNEMENT" title={saigneur?.name ?? 'Saigneur introuvable'} hint={monitor ? `${monitor.name} · ${monitor.lot}` : undefined}>
      {monitor && saigneur ? getPostControlPresence(monitor.id, saigneur.id) ? (
        <>
          <StepIndicator
            steps={STEPS}
            current={step}
            // The comparison needs a saved appraisal to compare.
            reachable={saved ? reachable : Math.min(reachable, 1)}
            onSelect={goTo}
          />
          {step === 0 && <MonitorStep appraisal={monitorAppraisal} onNext={() => goTo(1)} />}
          {step === 1 && (
            <CriteriaEvaluationForm
              answers={answers}
              onChangeAnswer={setAnswer}
              note={note}
              onChangeNote={setNote}
              hint="Vos appréciations · activez les critères réussis."
              saveLabel="Enregistrer et comparer"
              onSave={save}
            />
          )}
          {step === 2 && saved && (
            <ComparisonStep monitor={monitorAppraisal} controller={saved} onEdit={() => goTo(1)} onDone={() => router.back()} />
          )}
        </>
      ) : (
        <ThemedText themeColor="textSecondary">Seuls les saigneurs présents sont contrôlés : pointez ce saigneur présent avant de le contrôler.</ThemedText>
      ) : (
        <ThemedText themeColor="textSecondary">Ce saigneur n’est pas disponible.</ThemedText>
      )}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  headingBlock: { gap: Spacing.one },
  headingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  heading: { flexShrink: 1, fontSize: 20, lineHeight: 28, fontWeight: '700' },
  card: { borderRadius: 20, paddingHorizontal: Spacing.three },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.two },
  separator: { borderTopWidth: StyleSheet.hairlineWidth },
  criterionLabel: { flex: 1.2 },
  column: { flex: 1, alignItems: 'center', textAlign: 'center' },
  columnLabel: { fontSize: 11, lineHeight: 16, letterSpacing: 0.7 },
  gap: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
  gradePill: { minWidth: 76, borderRadius: 10, paddingHorizontal: Spacing.two, paddingVertical: Spacing.one, alignItems: 'center' },
  grade: { fontSize: 13, lineHeight: 18 },
  note: { borderRadius: 18, padding: Spacing.three, gap: Spacing.one },
  noteLabel: { fontSize: 11, lineHeight: 16, letterSpacing: 0.7 },
  secondaryAction: { alignSelf: 'center', paddingVertical: Spacing.two },
});
