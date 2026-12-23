import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

export type CriterionResult = 'good' | 'bad';

function ChoiceButton({
  label,
  value,
  selected,
  onPress,
}: {
  label: string;
  value: CriterionResult;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const color = value === 'good' ? theme.primary : theme.statusPending;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.choice,
        {
          backgroundColor: selected ? `${color}1F` : theme.background,
          borderColor: selected ? color : theme.backgroundSelected,
        },
        pressed && styles.pressed,
      ]}>
      <SymbolView
        name={
          value === 'good'
            ? { ios: 'checkmark.circle.fill', android: 'check_circle' }
            : { ios: 'xmark.circle.fill', android: 'cancel' }
        }
        size={19}
        tintColor={selected ? color : theme.textSecondary}
      />
      <ThemedText
        type="smallBold"
        style={{ color: selected ? color : theme.textSecondary }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

type CriterionRowProps = {
  label: string;
  goodLabel?: string;
  badLabel?: string;
  value?: CriterionResult;
  onChange: (value: CriterionResult) => void;
};

/** One criterion answered by a two-way choice, flagged until it is set. */
export function CriterionRow({
  label,
  goodLabel = 'Bon',
  badLabel = 'Mauvais',
  value,
  onChange,
}: CriterionRowProps) {
  const theme = useTheme();

  return (
    <View style={[styles.criterion, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.criterionHeading}>
        <ThemedText type="smallBold" style={styles.criterionLabel}>
          {label}
        </ThemedText>
        {!value && (
          <ThemedText type="small" themeColor="textSecondary" style={styles.requiredLabel}>
            Obligatoire
          </ThemedText>
        )}
      </View>
      <View style={styles.choices} accessibilityRole="radiogroup">
        <ChoiceButton
          label={goodLabel}
          value="good"
          selected={value === 'good'}
          onPress={() => onChange('good')}
        />
        <ChoiceButton
          label={badLabel}
          value="bad"
          selected={value === 'bad'}
          onPress={() => onChange('bad')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  criterion: { gap: Spacing.three, borderRadius: 20, padding: Spacing.three },
  criterionHeading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  criterionLabel: { flex: 1, fontSize: 15, lineHeight: 21 },
  requiredLabel: { fontSize: 11, lineHeight: 15 },
  choices: { flexDirection: 'row', gap: Spacing.two },
  choice: {
    minHeight: 46,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: Spacing.two,
  },
  pressed: { opacity: 0.72 },
});
