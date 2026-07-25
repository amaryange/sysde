import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { LinearProgressBar } from './linear-progress-bar';
import { ThemedText } from './themed-text';

type StatCardProps = {
  label: string;
  count: number;
  percent: number;
  color: string;
  icon: SymbolViewProps['name'];
  onPress?: (event: GestureResponderEvent) => void;
};

export function StatCard({ label, count, percent, color, icon, onPress }: StatCardProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement },
        pressed && onPress && styles.pressed,
      ]}>
      <View style={styles.headerRow}>
        <View style={[styles.iconCircle, { backgroundColor: `${color}26` }]}>
          <SymbolView name={icon} size={16} tintColor={color} />
        </View>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.label}>
          {label}
        </ThemedText>
        {onPress && (
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
            size={16}
            tintColor={theme.textSecondary}
          />
        )}
      </View>

      <ThemedText type="title" style={styles.count}>
        {count}
      </ThemedText>

      <View style={styles.progressRow}>
        <View style={styles.progressBarWrapper}>
          <LinearProgressBar progress={percent} color={color} trackColor={theme.backgroundSelected} />
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          {percent}%
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 160,
    borderRadius: Spacing.four,
    padding: Spacing.four,
    gap: Spacing.three,
    ...Platform.select({
      web: { boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)' },
      default: {
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: 1,
      },
    }),
  },
  pressed: {
    opacity: 0.7,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
  },
  count: {
    fontSize: 34,
    lineHeight: 38,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  progressBarWrapper: {
    flex: 1,
  },
});
