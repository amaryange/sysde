import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

import { LinearProgressBar } from './linear-progress-bar';
import { ThemedText } from './themed-text';

type ActionTileProps = {
  title: string;
  icon: SymbolViewProps['name'];
  /** Short status line under the title, e.g. "2 / 3 présences". */
  meta?: string;
  /** 0–100. Drawn as a thin bar under the meta when given. */
  progress?: number;
  onPress?: (event: GestureResponderEvent) => void;
  /** Not yet available: drawn muted and inert, the meta line saying why. */
  disabled?: boolean;
};

/**
 * Solid brand tile for a session's primary actions. Filled rather than tinted
 * because these are the screen's destinations, not a list to scan: the agent
 * should land on them without reading. The meta line and bar carry the state
 * of each step so it reads at a glance, before the tile is opened.
 */
export function ActionTile({ title, icon, meta, progress, onPress, disabled = false }: ActionTileProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const ink = disabled ? theme.textSecondary : theme.onPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={meta ? `${title}. ${meta}` : title}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.tile,
        isTablet && styles.tileTablet,
        disabled
          ? [styles.tileDisabled, { backgroundColor: theme.backgroundElement }]
          : { backgroundColor: pressed ? theme.primaryPressed : theme.primary },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.iconCircle, isTablet && styles.iconCircleTablet, { backgroundColor: `${ink}1F` }]}>
        <SymbolView name={icon} size={isTablet ? 34 : 28} tintColor={ink} />
      </View>

      <View style={styles.copy}>
        <ThemedText type="smallBold" style={[styles.title, isTablet && styles.titleTablet, { color: ink }]}>
          {title}
        </ThemedText>
        {meta && (
          <ThemedText type="small" style={[styles.meta, { color: ink }]}>
            {meta}
          </ThemedText>
        )}
      </View>

      {progress !== undefined && (
        <View style={styles.bar}>
          <LinearProgressBar progress={progress} color={ink} trackColor={`${ink}33`} height={4} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 148,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderRadius: 20,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  tileTablet: {
    minHeight: 176,
    gap: Spacing.three,
  },
  // Flat: the shadow is what makes the live tiles read as pressable.
  tileDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleTablet: {
    width: 68,
    height: 68,
    borderRadius: 34,
  },
  copy: {
    alignItems: 'center',
    gap: Spacing.half,
  },
  title: {
    fontSize: 17,
    lineHeight: 23,
    textAlign: 'center',
  },
  titleTablet: {
    fontSize: 19,
    lineHeight: 26,
  },
  meta: {
    // Below full ink so the title leads, still well over 4.5:1 on the green.
    opacity: 0.85,
    textAlign: 'center',
  },
  bar: {
    width: '70%',
    maxWidth: 160,
  },
});
