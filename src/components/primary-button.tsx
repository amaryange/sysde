import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  type GestureResponderEvent,
} from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type PrimaryButtonProps = {
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  isLoading?: boolean;
  disabled?: boolean;
  /** Inverts the button for use on a brand-coloured surface, where a green
   *  button on green would disappear. */
  onBrand?: boolean;
};

export function PrimaryButton({ label, onPress, isLoading, disabled, onBrand }: PrimaryButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || isLoading;

  const background = onBrand ? theme.onBrandSurface : theme.primary;
  const backgroundPressed = onBrand ? Colors.light.backgroundSelected : theme.primaryPressed;
  const foreground = onBrand ? theme.brandSurface : theme.onPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      style={({ pressed }) => [
        styles.button,
        // On a brand surface the input fields are light cards too, so the
        // button needs lift to stay legible as the action rather than a third
        // white block in the stack.
        onBrand && !isDisabled && styles.raised,
        {
          backgroundColor: pressed ? backgroundPressed : background,
          opacity: isDisabled ? 0.5 : 1,
        },
      ]}>
      {isLoading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <ThemedText style={[styles.label, { color: foreground }]}>{label}</ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  raised: {
    ...Platform.select({
      web: { boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)' },
      default: {
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
      },
    }),
  },
  label: {
    fontWeight: '600',
  },
});
