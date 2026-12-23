import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const COUNT = 3;
const SIZE = 36;
/** Chevrons overlap so the three read as one arrow, not a stack of icons.
 *  Scaled with SIZE — a fixed value would space them out as they grow. */
const OVERLAP = -SIZE * 0.54;
/** How far each chevron hops. */
const RISE = 11;
const HALF_CYCLE = 340;
/**
 * The higher the chevron, the later it fires, so the pulse travels upward —
 * the direction of the gesture it is hinting at.
 */
const STAGGER = 120;

const CHEVRON = {
  ios: 'chevron.up',
  android: 'keyboard_arrow_up',
} as const;

type ChevronProps = {
  delay: number;
  color: string;
  style?: ViewStyle;
};

function Chevron({ delay, color, style }: ChevronProps) {
  const hop = useSharedValue(0);

  useEffect(() => {
    hop.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: HALF_CYCLE, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: HALF_CYCLE, easing: Easing.in(Easing.quad) }),
        ),
        -1,
      ),
    );
  }, [delay, hop]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(hop.value, [0, 1], [0, -RISE]) }],
    opacity: interpolate(hop.value, [0, 1], [0.4, 1]),
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>
      <SymbolView name={CHEVRON} size={SIZE} tintColor={color} />
    </Animated.View>
  );
}

/**
 * Three hopping chevrons pointing up. Reanimated honours the OS reduce-motion
 * setting on repeating animations, so this settles into a static arrow rather
 * than looping when that is on.
 */
export function SwipeUpChevrons({ color }: { color: string }) {
  return (
    <View style={styles.root}>
      {Array.from({ length: COUNT }, (_, index) => (
        <Chevron
          key={index}
          // Index 0 is the topmost chevron, so it fires last.
          delay={(COUNT - 1 - index) * STAGGER}
          color={color}
          style={index > 0 ? styles.stacked : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
  },
  stacked: {
    marginTop: OVERLAP,
  },
});
