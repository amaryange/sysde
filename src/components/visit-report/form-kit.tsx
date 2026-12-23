import { SymbolView } from 'expo-symbols';
import { Children, type PropsWithChildren, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

/** A titled group of fields inside a block. */
export function FormSection({
  title,
  hint,
  action,
  children,
}: PropsWithChildren<{ title: string; hint?: string; action?: ReactNode }>) {
  const theme = useTheme();
  const isTablet = useIsTablet();

  return (
    <View style={[styles.section, isTablet && styles.sectionTablet, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.sectionHeading}>
        <View style={styles.sectionCopy}>
          <ThemedText type="smallBold" accessibilityRole="header" style={[styles.sectionTitle, isTablet && styles.sectionTitleTablet]}>
            {title}
          </ThemedText>
          {hint ? (
            <ThemedText type="small" themeColor="textSecondary">
              {hint}
            </ThemedText>
          ) : null}
        </View>
        {action}
      </View>
      {children}
    </View>
  );
}

/** Lays fields out in columns on a tablet, one under the other on a phone. */
export function FieldGrid({ columns = 2, children }: PropsWithChildren<{ columns?: 2 | 3 }>) {
  const isTablet = useIsTablet();
  const basis = !isTablet ? '100%' : columns === 3 ? '30%' : '45%';

  return (
    <View style={styles.grid}>
      {Children.toArray(children).map((child, index) => (
        <View key={index} style={[styles.gridItem, { flexBasis: basis }]}>
          {child}
        </View>
      ))}
    </View>
  );
}

export type ValueSource = 'prefilled' | 'auto';

export type ReadOnlyItem = { label: string; value?: string; source: ValueSource };

const SOURCE_LABEL: Record<ValueSource, string> = { prefilled: 'Pré-rempli', auto: 'Automatique' };

/** Values the agent does not type: known beforehand or captured by the device. */
export function ReadOnlyGrid({ items, columns = 3 }: { items: readonly ReadOnlyItem[]; columns?: 2 | 3 }) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const basis = isTablet ? (columns === 3 ? '30%' : '45%') : '45%';

  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <View
          key={item.label}
          style={[styles.readOnly, { flexBasis: basis, backgroundColor: theme.background }]}
          accessible
          accessibilityLabel={`${item.label} : ${item.value || 'non renseigné'}, ${SOURCE_LABEL[item.source].toLowerCase()}`}>
          <View style={styles.readOnlyHeading}>
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.readOnlyLabel}>
              {item.label}
            </ThemedText>
            <SymbolView
              name={
                item.source === 'auto'
                  ? { ios: 'bolt.fill', android: 'bolt' }
                  : { ios: 'lock.fill', android: 'lock' }
              }
              size={11}
              tintColor={theme.textSecondary}
            />
          </View>
          <ThemedText type="smallBold" numberOfLines={2} style={[styles.readOnlyValue, isTablet && styles.readOnlyValueTablet]}>
            {item.value || '—'}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

/** Explains the read-only markers once per block; list only those the block shows. */
export function SourceLegend({ sources = ['prefilled', 'auto'] }: { sources?: readonly ValueSource[] }) {
  const theme = useTheme();
  return (
    <View style={styles.legend}>
      {sources.map((source) => (
        <View key={source} style={styles.legendItem}>
          <SymbolView
            name={source === 'auto' ? { ios: 'bolt.fill', android: 'bolt' } : { ios: 'lock.fill', android: 'lock' }}
            size={11}
            tintColor={theme.textSecondary}
          />
          <ThemedText type="small" themeColor="textSecondary">{SOURCE_LABEL[source]}</ThemedText>
        </View>
      ))}
    </View>
  );
}

/** Dashed call to action that appends a row (parcel, recommendation…) to a block. */
export function AddRowButton({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.add, { borderColor: theme.primary }, pressed && styles.pressed]}>
      <SymbolView name={{ ios: 'plus', android: 'add' }} size={18} tintColor={theme.primary} />
      <ThemedText type="smallBold" themeColor="primary">
        {label}
      </ThemedText>
    </Pressable>
  );
}

/** Trash button for a `FormSection` action slot. */
export function RemoveRowButton({ accessibilityLabel, onPress }: { accessibilityLabel: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
      <SymbolView name={{ ios: 'trash', android: 'delete' }} size={18} tintColor={theme.statusPending} />
    </Pressable>
  );
}

export type ChoiceTone = 'positive' | 'negative' | 'neutral';

export type ChoiceOption<T extends string | boolean> = { value: T; label: string; tone?: ChoiceTone };

type ChoiceGroupProps<T extends string | boolean> = {
  label?: string;
  options: readonly ChoiceOption<T>[];
  value: T | null | undefined;
  onChange: (value: T) => void;
  disabled?: boolean;
  /** Narrow segments, for a choice beside a label rather than under it. */
  compact?: boolean;
};

/** A one-of-n choice drawn as segments, each a full-size touch target. */
export function ChoiceGroup<T extends string | boolean>({
  label,
  options,
  value,
  onChange,
  disabled,
  compact,
}: ChoiceGroupProps<T>) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const toneColor = (tone: ChoiceTone = 'positive') =>
    tone === 'positive' ? theme.primary : tone === 'negative' ? theme.statusPending : theme.textSecondary;

  return (
    <View style={styles.choiceWrapper}>
      {label ? (
        <ThemedText type="smallBold" style={[styles.choiceLabel, isTablet && styles.choiceLabelTablet]}>
          {label}
        </ThemedText>
      ) : null}
      <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option) => {
          const selected = option.value === value;
          const color = toneColor(option.tone);
          return (
            <Pressable
              key={String(option.value)}
              onPress={() => onChange(option.value)}
              disabled={disabled}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected, disabled }}
              style={({ pressed }) => [
                styles.choice,
                compact && styles.choiceCompact,
                isTablet && styles.choiceTablet,
                {
                  backgroundColor: selected ? `${color}1F` : theme.background,
                  borderColor: selected ? color : theme.backgroundSelected,
                },
                disabled && !selected && styles.choiceDisabled,
                pressed && styles.pressed,
              ]}>
              <ThemedText
                type="smallBold"
                numberOfLines={1}
                style={[styles.choiceText, isTablet && styles.choiceTextTablet, { color: selected ? color : theme.textSecondary }]}>
                {option.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const YES_NO: readonly ChoiceOption<boolean>[] = [
  { value: true, label: 'Oui' },
  { value: false, label: 'Non', tone: 'neutral' },
];

/** One-tap fills for a free-text field. */
export function SuggestionChips({
  options,
  value,
  onPick,
  disabled,
}: {
  options: readonly string[];
  value: string;
  onPick: (value: string) => void;
  disabled?: boolean;
}) {
  const theme = useTheme();
  if (disabled) return null;

  return (
    <View style={styles.chips}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onPick(option)}
            accessibilityRole="button"
            accessibilityLabel={`Remplir avec ${option}`}
            accessibilityState={{ selected }}
            style={({ pressed }) => [
              styles.chip,
              { backgroundColor: selected ? `${theme.primary}1F` : theme.background, borderColor: selected ? theme.primary : theme.backgroundSelected },
              pressed && styles.pressed,
            ]}>
            <ThemedText type="small" style={{ color: selected ? theme.primary : theme.text }}>
              {option}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Lists what is still missing in the block. */
export function MissingNotice({ issues }: { issues: readonly string[] }) {
  const theme = useTheme();
  if (issues.length === 0) return null;
  const shown = issues.slice(0, 4);

  return (
    <View style={[styles.notice, { backgroundColor: `${theme.statusLate}1F` }]} accessibilityRole="summary">
      <SymbolView name={{ ios: 'exclamationmark.circle.fill', android: 'error' }} size={18} tintColor={theme.statusLate} />
      <ThemedText type="small" style={styles.noticeText}>
        À compléter : {shown.join(', ')}
        {issues.length > shown.length ? ` et ${issues.length - shown.length} autre${issues.length - shown.length > 1 ? 's' : ''}` : ''}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.three, borderRadius: 24, padding: Spacing.three },
  sectionTablet: { padding: Spacing.four, gap: Spacing.four },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  sectionCopy: { flex: 1, minWidth: 0, gap: Spacing.half },
  sectionTitle: { fontSize: 17, lineHeight: 24 },
  sectionTitleTablet: { fontSize: 20, lineHeight: 28 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  gridItem: { flexGrow: 1, minWidth: 0 },
  readOnly: { flexGrow: 1, minWidth: 0, borderRadius: 16, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, gap: Spacing.half },
  readOnlyHeading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  readOnlyLabel: { flexShrink: 1, fontSize: 12, lineHeight: 16 },
  readOnlyValue: { fontSize: 15, lineHeight: 21 },
  readOnlyValueTablet: { fontSize: 17, lineHeight: 24 },
  legend: { flexDirection: 'row', gap: Spacing.three },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  choiceWrapper: { gap: Spacing.one },
  choiceLabel: { paddingLeft: Spacing.one, fontSize: 16, lineHeight: 22 },
  choiceLabelTablet: { fontSize: 20, lineHeight: 28 },
  choices: { flexDirection: 'row', gap: Spacing.two },
  choice: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1.5,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  choiceCompact: { minWidth: 64 },
  choiceTablet: { minHeight: 56 },
  choiceDisabled: { opacity: 0.45 },
  choiceText: { fontSize: 14 },
  choiceTextTablet: { fontSize: 16 },
  pressed: { opacity: 0.72 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: { minHeight: 36, borderWidth: 1, borderRadius: 999, paddingHorizontal: Spacing.three, justifyContent: 'center' },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  add: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 18,
  },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two, borderRadius: 16, padding: Spacing.three },
  noticeText: { flex: 1 },
});
