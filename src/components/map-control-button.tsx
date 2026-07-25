import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { ActivityIndicator, Platform, Pressable, StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type MapControlButtonProps = {
  icon: SymbolViewProps['name'];
  onPress: () => void;
  accessibilityLabel: string;
  isBusy?: boolean;
  active?: boolean;
};

/** Floating primary-colored control that sits on top of the map (layers, locate…). */
export function MapControlButton({ icon, onPress, accessibilityLabel, isBusy, active }: MapControlButtonProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={isBusy}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: isBusy, selected: active }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: active ? theme.primaryPressed : theme.primary },
        pressed && styles.pressed,
      ]}>
      {isBusy ? (
        <ActivityIndicator size="small" color={theme.onPrimary} />
      ) : (
        <SymbolView name={icon} size={22} tintColor={theme.onPrimary} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: { boxShadow: '0 2px 6px rgba(0, 0, 0, 0.25)' },
      default: {
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
        elevation: 4,
      },
    }),
  },
  pressed: {
    opacity: 0.85,
  },
});
