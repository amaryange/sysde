import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type ListCardProps = {
  title: string;
  subtitle?: string;
  icon: SymbolViewProps['name'];
  onPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
};

export function ListCard({ title, subtitle, icon, onPress, disabled = false }: ListCardProps) {
  const theme = useTheme();
  const isDisabled = disabled || !onPress;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: disabled ? theme.backgroundSelected : theme.backgroundElement },
        disabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
      ]}>
      <View style={[styles.iconCircle, { backgroundColor: disabled ? theme.backgroundElement : `${theme.primary}1F` }]}>
        <SymbolView name={icon} size={22} tintColor={disabled ? theme.textSecondary : theme.primary} />
      </View>

      <View style={styles.textBlock}>
        <ThemedText type="smallBold" style={disabled ? { color: theme.textSecondary } : undefined}>{title}</ThemedText>
        {subtitle && (
          <ThemedText type="small" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        )}
      </View>

      {!disabled && (
        <SymbolView
          name={{ ios: 'chevron.right', android: 'chevron_right' }}
          size={16}
          tintColor={theme.textSecondary}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: Spacing.four,
    padding: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    elevation: 0,
    shadowOpacity: 0,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
    gap: Spacing.half,
  },
});
