import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SWEEP_DURATION = 900;

type ProgressRingProps = {
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  trackColor: string;
  /** Sweeps the arc up from empty on mount instead of painting it filled. */
  animated?: boolean;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function ProgressRing({
  progress,
  size,
  strokeWidth,
  color,
  trackColor,
  animated = false,
  children,
  style,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, progress));

  // Seeded at the final value when static, so a non-animated ring is correct on
  // its very first frame rather than flashing empty.
  const sweep = useSharedValue(animated ? 0 : clamped);

  useEffect(() => {
    // `withTiming` defaults to `ReduceMotion.System`, so this lands straight on
    // the final value when the OS asks for reduced motion.
    sweep.value = animated
      ? withTiming(clamped, { duration: SWEEP_DURATION, easing: Easing.out(Easing.cubic) })
      : clamped;
  }, [animated, clamped, sweep]);

  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - sweep.value / 100),
  }));

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={arcProps}
          strokeLinecap="round"
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
