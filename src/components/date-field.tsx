import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { formatFullDate, parseCalendarDate, startOfToday, toCalendarDate } from '@/lib/date';

import { MonthCalendar } from './month-calendar';
import { ThemedText } from './themed-text';

const NO_SUMMARIES = new Map();

type DateFieldProps = {
  label: string;
  /** `YYYY-MM-DD`, or empty. */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  /** Shows an erase button while a date is set, for values that may stay blank. */
  clearable?: boolean;
};

/** A calendar day, picked from a month grid rather than typed. */
export function DateField({
  label,
  value,
  onChange,
  disabled,
  placeholder = 'Choisir une date',
  clearable,
}: DateFieldProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const [isOpen, setIsOpen] = useState(false);
  const today = startOfToday();
  const selected = value ? parseCalendarDate(value) : today;
  const [month, setMonth] = useState(selected);

  function open() {
    setMonth(selected);
    setIsOpen(true);
  }

  const shiftMonth = (delta: number) =>
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));

  return (
    <View style={styles.wrapper}>
      <ThemedText type="smallBold" style={[styles.label, isTablet && styles.labelTablet]}>
        {label}
      </ThemedText>
      <Pressable
        onPress={open}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label} : ${value ? formatFullDate(selected) : 'non renseignée'}`}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          styles.field,
          isTablet && styles.fieldTablet,
          {
            backgroundColor: disabled ? theme.backgroundElement : theme.background,
            borderColor: disabled ? 'transparent' : theme.backgroundSelected,
          },
          pressed && styles.pressed,
        ]}>
        <SymbolView
          name={{ ios: 'calendar', android: 'calendar_today' }}
          size={isTablet ? 22 : 18}
          tintColor={disabled ? theme.textSecondary : theme.primary}
        />
        <ThemedText
          numberOfLines={1}
          style={[styles.value, isTablet && styles.valueTablet, !value && { color: theme.textSecondary }]}>
          {value ? formatFullDate(selected) : placeholder}
        </ThemedText>
        {clearable && value && !disabled ? (
          <Pressable
            onPress={() => onChange('')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Effacer : ${label}`}
            style={({ pressed }) => [styles.clear, pressed && styles.pressed]}>
            <SymbolView name={{ ios: 'xmark.circle.fill', android: 'cancel' }} size={20} tintColor={theme.textSecondary} />
          </Pressable>
        ) : null}
      </Pressable>

      <Modal visible={isOpen} transparent animationType="fade" onRequestClose={() => setIsOpen(false)}>
        <Pressable
          style={styles.backdrop}
          onPress={() => setIsOpen(false)}
          accessibilityRole="button"
          accessibilityLabel="Fermer le calendrier">
          {/* Swallows taps so only the backdrop closes the sheet. */}
          <Pressable
            style={[styles.sheet, { backgroundColor: theme.background, borderColor: theme.backgroundSelected }]}
            onPress={() => {}}
            accessible={false}>
            <View style={styles.sheetHeader}>
              <ThemedText type="smallBold" style={styles.sheetTitle} numberOfLines={1}>
                {label}
              </ThemedText>
              <View style={styles.monthNav}>
                <Pressable
                  onPress={() => shiftMonth(-1)}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel="Mois précédent"
                  style={[styles.navButton, { backgroundColor: theme.backgroundElement }]}>
                  <SymbolView name={{ ios: 'chevron.left', android: 'chevron_left' }} size={18} tintColor={theme.text} />
                </Pressable>
                <Pressable
                  onPress={() => shiftMonth(1)}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel="Mois suivant"
                  style={[styles.navButton, { backgroundColor: theme.backgroundElement }]}>
                  <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right' }} size={18} tintColor={theme.text} />
                </Pressable>
              </View>
            </View>
            <MonthCalendar
              month={month}
              today={today}
              selected={selected}
              summaries={NO_SUMMARIES}
              showLegend={false}
              onSelect={(date) => {
                onChange(toCalendarDate(date));
                setIsOpen(false);
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: Spacing.one },
  label: { paddingLeft: Spacing.one, fontSize: 16, lineHeight: 22 },
  labelTablet: { fontSize: 20, lineHeight: 28 },
  field: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
  },
  fieldTablet: { height: 72, borderRadius: 18, paddingHorizontal: Spacing.four },
  value: { flex: 1, fontSize: 16, fontWeight: '500' },
  valueTablet: { fontSize: 19 },
  pressed: { opacity: 0.75 },
  clear: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  backdrop: {
    flex: 1,
    // Dark enough to separate the sheet from a page of the same colour in dark mode.
    backgroundColor: '#000000B3',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  sheetTitle: { flex: 1, fontSize: 18, lineHeight: 24 },
  monthNav: { flexDirection: 'row', gap: Spacing.two },
  navButton: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
