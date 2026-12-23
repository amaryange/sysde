import { Platform, Pressable, StyleSheet, Switch, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type PresenceRowProps = {
  name: string;
  reference: string;
  present: boolean;
  onToggle: () => void;
  accessibilityLabel: string;
  /** The sheet is submitted: the row still reads, but no longer toggles. */
  locked?: boolean;
};

/** One participant on an attendance sheet, toggled present or absent. */
export function PresenceRow({ name, reference, present, onToggle, accessibilityLabel, locked }: PresenceRowProps) {
  const theme = useTheme();
  const nameParts = name.trim().split(/\s+/);
  const initials = `${nameParts[0]?.[0] ?? ''}${nameParts.at(-1)?.[0] ?? ''}`.toUpperCase();

  return (
    // The whole row flips the toggle: a 50-point switch is a small target for
    // a gloved hand in the field.
    <Pressable
      onPress={onToggle}
      disabled={locked}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: present, disabled: locked }}
      style={({ pressed }) => [
        styles.participant,
        { backgroundColor: theme.background, borderColor: present ? `${theme.primary}59` : theme.backgroundSelected },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.avatar, { backgroundColor: `${theme.primary}17` }]}>
        <ThemedText type="smallBold" themeColor="primary">{initials}</ThemedText>
      </View>
      <View style={styles.identityCopy}>
        <ThemedText type="smallBold" numberOfLines={1} style={styles.name}>{name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>{reference}</ThemedText>
      </View>
      <ThemedText
        type="smallBold"
        style={[styles.stateLabel, { color: present ? theme.primary : theme.textSecondary }]}>
        {present ? 'Présent' : 'Absent'}
      </ThemedText>
      {/* Display only — the row above owns the touch and the accessibility
          role, so the two cannot disagree. */}
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Switch
          value={present}
          disabled={locked}
          trackColor={{ false: theme.backgroundSelected, true: theme.primary }}
          thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
          ios_backgroundColor={theme.backgroundSelected}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  participant: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, borderRadius: 20, borderWidth: 1, padding: Spacing.three },
  pressed: { opacity: 0.75 },
  avatar: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  identityCopy: { flex: 1, gap: Spacing.half },
  name: { fontSize: 17, lineHeight: 24 },
  // Fixed so the switches line up whichever word sits beside them.
  stateLabel: { minWidth: 58, textAlign: 'right' },
});
