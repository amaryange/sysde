import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type GestureResponderEvent,
} from 'react-native';

import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type PrimaryButtonProps = {
  label: string;
  /** Overrides the spoken label when the visible one is shortened. */
  accessibilityLabel?: string;
  onPress: (event: GestureResponderEvent) => void;
  isLoading?: boolean;
  disabled?: boolean;
};

export function PrimaryButton({ label, accessibilityLabel, onPress, isLoading, disabled }: PrimaryButtonProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const isDisabled = Boolean(disabled || isLoading);

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      style={({ pressed }) => [
        styles.button,
        isTablet && styles.buttonTablet,
        !isDisabled && styles.raised,
        {
          backgroundColor: pressed ? theme.primaryPressed : theme.primary,
          opacity: isDisabled ? 0.5 : 1,
        },
      ]}>
      {isLoading ? (
        <ActivityIndicator color={theme.onPrimary} />
      ) : (
        <ThemedText
          numberOfLines={1}
          style={[styles.label, isTablet && styles.labelTablet, { color: theme.onPrimary }]}>
          {label}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 58,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    // Keeps a long label off the rounded edges; it truncates rather than wraps.
    paddingHorizontal: Spacing.three,
  },
  raised: {
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  buttonTablet: {
    height: 68,
    borderRadius: 18,
  },
  label: {
    fontWeight: '600',
    textAlign: 'center',
  },
  labelTablet: {
    fontSize: 19,
    lineHeight: 26,
  },
});
