import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

const UNDERLINE_HEIGHT = 3;
const SLIDE = { duration: 220, easing: Easing.out(Easing.cubic) };
/** Floor for the tappable cell height, independent of label length. */
const MIN_TARGET = 44;

export type FilterOption<T extends string> = {
  key: T;
  label: string;
  icon: SymbolViewProps['name'];
};

type FilterStripProps<T extends string> = {
  options: readonly FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  indicatorColor?: string;
};

/**
 * Full-bleed strip of equal cells, each with its icon above the label, an
 * underline marking the active one and hairline separators between them.
 *
 * The underline slides rather than cutting to position — the only liberty taken
 * over the source design, and one that leaves the composition untouched.
 */
export function FilterStrip<T extends string>({
  options,
  value,
  onChange,
  indicatorColor,
}: FilterStripProps<T>) {
  const theme = useTheme();
  const [stripWidth, setStripWidth] = useState(0);

  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.key === value),
  );
  const cellWidth = stripWidth > 0 ? stripWidth / options.length : 0;

  const offset = useSharedValue(activeIndex);

  useEffect(() => {
    offset.value = withTiming(activeIndex, SLIDE);
  }, [activeIndex, offset]);

  const underlineStyle = useAnimatedStyle(() => ({
    width: cellWidth,
    transform: [{ translateX: offset.value * cellWidth }],
  }));

  return (
    <View onLayout={(event) => setStripWidth(event.nativeEvent.layout.width)}>
      <View style={styles.row}>
        {options.map((option, index) => {
          const isActive = option.key === value;
          const tint = isActive ? theme.text : theme.textSecondary;

          return (
            <View key={option.key} style={styles.cell}>
              {index > 0 && (
                <View style={[styles.separator, { backgroundColor: theme.backgroundSelected }]} />
              )}

              <Pressable
                onPress={() => onChange(option.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={option.label}
                style={styles.item}>
                <SymbolView name={option.icon} size={22} tintColor={tint} />
                <ThemedText
                  type="smallBold"
                  numberOfLines={1}
                  style={[styles.label, { color: tint }]}>
                  {option.label}
                </ThemedText>
              </Pressable>
            </View>
          );
        })}
      </View>

      <View style={[styles.rule, { backgroundColor: theme.backgroundSelected }]} />

      {cellWidth > 0 && (
        <Animated.View
          style={[
            styles.underline,
            { backgroundColor: indicatorColor ?? theme.primary },
            underlineStyle,
          ]}
          pointerEvents="none"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
  },
  separator: {
    position: 'absolute',
    left: 0,
    // Inset so the hairline reads as a divider between cells rather than as a
    // full-height rule boxing them in.
    top: Spacing.two,
    bottom: Spacing.two,
    width: StyleSheet.hairlineWidth,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    minHeight: MIN_TARGET,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
  },
  label: {
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
  },
  underline: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: UNDERLINE_HEIGHT,
    borderRadius: UNDERLINE_HEIGHT / 2,
  },
});
