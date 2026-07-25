import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type SettingsRowProps = {
  label: string;
  icon: SymbolViewProps['name'];
  onPress?: (event: GestureResponderEvent) => void;
  /** Tint for the icon and label. Defaults to the standard text color. */
  tone?: ThemeColor;
  /** Hide the bottom hairline (e.g. last row before a spacer). */
  hideDivider?: boolean;
};

export function SettingsRow({ label, icon, onPress, tone, hideDivider }: SettingsRowProps) {
  const theme = useTheme();
  const color = theme[tone ?? 'text'];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.row,
        !hideDivider && { borderBottomColor: theme.backgroundSelected, borderBottomWidth: StyleSheet.hairlineWidth },
        pressed && onPress && { backgroundColor: theme.backgroundElement },
      ]}>
      <View style={styles.iconSlot}>
        <SymbolView name={icon} size={24} tintColor={tone ? color : theme.textSecondary} />
      </View>

      <ThemedText type="default" style={[styles.label, { color }]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
  },
  iconSlot: {
    width: 28,
    alignItems: 'center',
  },
  label: {
    flex: 1,
  },
});
