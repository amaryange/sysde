import { Platform, Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import {
  DRY_SCHOOL_CRITERIA,
  type DrySchoolAnswers,
  type DrySchoolCriterionId,
  type DrySchoolCriterionResult,
} from '@/data/training';
import { useTheme } from '@/hooks/use-theme';

import { PrimaryButton } from './primary-button';
import { ThemedText } from './themed-text';

type CriteriaEvaluationFormProps = {
  answers: DrySchoolAnswers;
  onChangeAnswer: (criterionId: DrySchoolCriterionId, value: DrySchoolCriterionResult) => void;
  note: string;
  onChangeNote: (note: string) => void;
  /** Line under the heading, e.g. the participant's attendance. */
  hint: string;
  onSave: () => void;
  saveLabel?: string;
};

/**
 * A switch has two states, so an untouched criterion reads as "Mauvais": the
 * agent switches on what was done right, and a participant can never come out
 * "Acquis" by omission.
 */
export function initialAnswers(existing?: DrySchoolAnswers): DrySchoolAnswers {
  return Object.fromEntries(
    DRY_SCHOOL_CRITERIA.map((criterion) => [criterion.id, existing?.[criterion.id] ?? 'bad']),
  ) as DrySchoolAnswers;
}

/** Grades a participant on every dry-school criterion, plus an optional note. */
export function CriteriaEvaluationForm({ answers, onChangeAnswer, note, onChangeNote, hint, onSave, saveLabel = 'Enregistrer l’évaluation' }: CriteriaEvaluationFormProps) {
  const theme = useTheme();
  const goodCount = DRY_SCHOOL_CRITERIA.filter((criterion) => answers[criterion.id] === 'good').length;

  return (
    <>
      <View style={styles.headingBlock}>
        <View style={styles.headingRow}>
          <ThemedText style={styles.heading}>Critères</ThemedText>
          <ThemedText type="smallBold" themeColor="primary">
            {goodCount}/{DRY_SCHOOL_CRITERIA.length} bons
          </ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary">{hint}</ThemedText>
      </View>

      {/* One grouped card rather than a card per criterion: the five rows fit
          on screen together with the note and the save button. */}
      <View style={[styles.criteriaList, { backgroundColor: theme.backgroundElement }]}>
        {DRY_SCHOOL_CRITERIA.map((criterion, index) => {
          const good = answers[criterion.id] === 'good';
          return (
            // The whole row flips the switch, as on the attendance sheet.
            <Pressable
              key={criterion.id}
              onPress={() => onChangeAnswer(criterion.id, good ? 'bad' : 'good')}
              accessibilityRole="switch"
              accessibilityLabel={`${criterion.label}, bon`}
              accessibilityState={{ checked: good }}
              style={({ pressed }) => [
                styles.criterion,
                index > 0 && [styles.separator, { borderTopColor: theme.backgroundSelected }],
                pressed && styles.pressed,
              ]}>
              <ThemedText type="smallBold" style={styles.criterionLabel}>{criterion.label}</ThemedText>
              <ThemedText
                type="smallBold"
                style={[styles.stateLabel, { color: good ? theme.primary : theme.statusPending }]}>
                {good ? 'Bon' : 'Mauvais'}
              </ThemedText>
              {/* Display only — the row owns the touch and the accessibility role. */}
              <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Switch
                  value={good}
                  trackColor={{ false: theme.backgroundSelected, true: theme.primary }}
                  thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
                  ios_backgroundColor={theme.backgroundSelected}
                />
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.noteGroup}>
        <ThemedText type="smallBold">Observation (facultative)</ThemedText>
        <TextInput
          value={note}
          onChangeText={onChangeNote}
          multiline
          placeholder="Ajouter une observation"
          placeholderTextColor={theme.textSecondary}
          textAlignVertical="top"
          style={[styles.noteInput, { color: theme.text, backgroundColor: theme.backgroundElement }]}
        />
      </View>
      <PrimaryButton label={saveLabel} onPress={onSave} />
    </>
  );
}

const styles = StyleSheet.create({
  headingBlock: { gap: Spacing.one },
  headingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '700' },
  criteriaList: { borderRadius: 20, paddingHorizontal: Spacing.three },
  criterion: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.two },
  separator: { borderTopWidth: StyleSheet.hairlineWidth },
  pressed: { opacity: 0.75 },
  criterionLabel: { flex: 1, fontSize: 16, lineHeight: 22 },
  // Fixed so the switches line up whichever word sits beside them.
  stateLabel: { minWidth: 70, textAlign: 'right' },
  noteGroup: { gap: Spacing.two, marginTop: Spacing.one },
  noteInput: { minHeight: 96, borderRadius: 18, padding: Spacing.three, fontSize: 16, lineHeight: 24 },
});
