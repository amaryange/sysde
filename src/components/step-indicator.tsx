import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type StepIndicatorProps = {
  steps: readonly string[];
  /** Zero-based. */
  current: number;
  /** Steps up to this index (inclusive) can be revisited. */
  reachable: number;
  onSelect: (index: number) => void;
};

/** Numbered steps of a short flow; reached steps can be tapped to go back. */
export function StepIndicator({ steps, current, reachable, onSelect }: StepIndicatorProps) {
  const theme = useTheme();

  return (
    <View style={styles.row} accessibilityRole="tablist">
      {steps.map((label, index) => {
        const active = index === current;
        const done = index < current;
        const enabled = index <= reachable && !active;
        const color = active || done ? theme.primary : theme.textSecondary;
        return (
          <Pressable
            key={label}
            onPress={() => onSelect(index)}
            disabled={!enabled}
            accessibilityRole="tab"
            accessibilityLabel={`Étape ${index + 1} sur ${steps.length} : ${label}`}
            accessibilityState={{ selected: active, disabled: !enabled && !active }}
            style={({ pressed }) => [styles.step, pressed && styles.pressed]}>
            <View style={[styles.bar, { backgroundColor: active || done ? theme.primary : theme.backgroundSelected }]} />
            <View style={styles.labelRow}>
              {done ? (
                <SymbolView name={{ ios: 'checkmark.circle.fill', android: 'check_circle' }} size={16} tintColor={theme.primary} />
              ) : (
                <ThemedText type="smallBold" style={[styles.number, { color }]}>{index + 1}</ThemedText>
              )}
              <ThemedText type="small" numberOfLines={1} style={[styles.label, { color }, active && styles.labelActive]}>
                {label}
              </ThemedText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.two },
  step: { flex: 1, gap: Spacing.two, paddingVertical: Spacing.one, minHeight: 44 },
  pressed: { opacity: 0.7 },
  bar: { height: 4, borderRadius: 2 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  number: { fontSize: 13, lineHeight: 18 },
  label: { flexShrink: 1, fontSize: 13, lineHeight: 18 },
  labelActive: { fontWeight: '700' },
});
