import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type ScopeSelectorProps = {
  label: string;
  value?: string;
  /** Shown in place of `value` until a choice is made, e.g. "Choisir une section". */
  placeholder: string;
  hint: string;
  icon: SymbolViewProps['name'];
  onPress: () => void;
  disabled?: boolean;
};

/** A labelled field that opens a picker: section, village and the like. */
export function ScopeSelector({ label, value, placeholder, hint, icon, onPress, disabled = false }: ScopeSelectorProps) {
  const theme = useTheme();
  return (
    <View style={styles.group}>
      <ThemedText type="smallBold" themeColor="primary" style={styles.fieldLabel}>{label}</ThemedText>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={value ? `${label} : ${value}. Changer` : placeholder}
        style={({ pressed }) => [styles.selector, { backgroundColor: theme.backgroundElement, opacity: disabled ? 0.5 : pressed ? 0.75 : 1 }]}>
        <View style={[styles.selectorIcon, { backgroundColor: `${theme.primary}1F` }]}>
          <SymbolView name={icon} size={21} tintColor={theme.primary} />
        </View>
        <View style={styles.selectorCopy}>
          <ThemedText type="smallBold" style={styles.selectorName}>{value ?? placeholder}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">{hint}</ThemedText>
        </View>
        <SymbolView name={{ ios: 'chevron.up.chevron.down', android: 'unfold_more' }} size={20} tintColor={theme.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  fieldLabel: { letterSpacing: 1 },
  selector: { minHeight: 76, borderRadius: 20, padding: Spacing.three, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  selectorIcon: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  selectorCopy: { flex: 1, gap: Spacing.half },
  selectorName: { fontSize: 16, lineHeight: 22 },
});
