/**
 * Animated SYSDE brand mark: a trifoliate hévéa leaf that draws itself stroke
 * by stroke, fills once the outline lands, then hands over to the wordmark.
 *
 * A single `progress` shared value drives the whole drawing — each stroke reads
 * its own window out of it (`from` → `to`), which is what produces the stagger
 * without juggling one timing per path. Reanimated honours the OS "reduce
 * motion" setting by default, so the mark snaps straight to its finished state
 * when that is enabled.
 */

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import {
  BLADE_D,
  BLADE_LENGTH,
  BLADE_WIDTH,
  FORK_X,
  FORK_Y,
  LEAFLETS,
  LEAF_VIEWBOX,
  MIDRIB_D,
  MIDRIB_LENGTH,
  MIDRIB_WIDTH,
  STEM_D,
  STEM_LENGTH,
  STEM_WIDTH,
  VEINS_D,
  VEINS_LENGTH,
  VEIN_WIDTH,
  type LeafletKey,
} from '@/constants/leaf';
import { riseIn } from '@/lib/motion';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

const AnimatedPath = Animated.createAnimatedComponent(Path);

// --- Timeline (ms) ---------------------------------------------------------
// Kept under a second: the form fades in alongside the flourish rather than
// after it, so the screen is usable before the animation finishes.
const DRAW_DURATION = 850;
const FILL_DELAY = 480;
const FILL_DURATION = 380;
const WORD_DELAY = 560;
const WORD_STEP = 40;

// --- Draw windows ----------------------------------------------------------
// Each leaflet reads its own slice of `progress`; the offsets between them are
// what produce the stagger. Within a leaflet the outline leads, the midrib
// follows, and the lateral veins fill in last. The geometry lives in
// constants/leaf.
const BLADE_SPAN = 0.4;
const MIDRIB_OFFSET = 0.28;
const MIDRIB_SPAN = 0.24;
const VEINS_OFFSET = 0.4;
const VEINS_SPAN = 0.26;

const DRAW_START: Record<LeafletKey, number> = {
  left: 0.1,
  center: 0.17,
  right: 0.24,
};

const WORD = ['S', 'Y', 'S', 'D', 'E'];

type DrawnPathProps = {
  d: string;
  length: number;
  /** Window within `progress` over which this stroke draws itself. */
  from: number;
  to: number;
  progress: SharedValue<number>;
  fillProgress: SharedValue<number>;
  color: string;
  strokeWidth: number;
  /** Peak fill opacity; 0 leaves the path as an outline. */
  maxFill?: number;
};

function DrawnPath({
  d,
  length,
  from,
  to,
  progress,
  fillProgress,
  color,
  strokeWidth,
  maxFill = 0,
}: DrawnPathProps) {
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: interpolate(progress.value, [from, to], [length, 0], Extrapolation.CLAMP),
    fillOpacity: fillProgress.value * maxFill,
  }));

  return (
    <AnimatedPath
      d={d}
      fill={maxFill > 0 ? color : 'none'}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={length}
      animatedProps={animatedProps}
    />
  );
}

export type SysdeMarkProps = {
  size?: number;
  /** `onBrand` inverts the mark for use on a brand-coloured surface. */
  tone?: 'brand' | 'onBrand';
};

export function SysdeMark({ size = 92, tone = 'brand' }: SysdeMarkProps) {
  const theme = useTheme();

  const progress = useSharedValue(0);
  const fillProgress = useSharedValue(0);
  const pop = useSharedValue(1);

  useEffect(() => {
    progress.value = withTiming(1, { duration: DRAW_DURATION, easing: Easing.linear });
    fillProgress.value = withDelay(FILL_DELAY, withTiming(1, { duration: FILL_DURATION }));
    // A single breath as the fill lands, so the mark settles instead of
    // simply stopping.
    pop.value = withDelay(
      FILL_DELAY,
      withSequence(
        withTiming(1.06, { duration: 170, easing: Easing.out(Easing.quad) }),
        withSpring(1, { damping: 9, stiffness: 170 }),
      ),
    );
  }, [progress, fillProgress, pop]);

  const emblemStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  const isInverted = tone === 'onBrand';
  const color = isInverted ? theme.onBrandSurface : theme.primary;
  const maxFill = isInverted ? 0.24 : 0.16;
  // Below roughly 60px the lateral veins collapse into a smudge.
  const showVeins = size >= 60;

  const letterSize = Math.round(size * 0.32);

  return (
    <View style={styles.root}>
      <Animated.View style={emblemStyle}>
        <Svg width={size} height={size} viewBox={`0 0 ${LEAF_VIEWBOX} ${LEAF_VIEWBOX}`}>
          <DrawnPath
            d={STEM_D}
            length={STEM_LENGTH}
            from={0}
            to={0.16}
            progress={progress}
            fillProgress={fillProgress}
            color={color}
            strokeWidth={STEM_WIDTH}
          />

          {LEAFLETS.map((leaflet) => {
            const start = DRAW_START[leaflet.key];

            return (
              <G
                key={leaflet.key}
                rotation={leaflet.rotation}
                originX={FORK_X}
                originY={FORK_Y}
                scale={leaflet.scale}>
                <DrawnPath
                  d={BLADE_D}
                  length={BLADE_LENGTH}
                  from={start}
                  to={start + BLADE_SPAN}
                  progress={progress}
                  fillProgress={fillProgress}
                  color={color}
                  strokeWidth={BLADE_WIDTH}
                  maxFill={maxFill}
                />
                <DrawnPath
                  d={MIDRIB_D}
                  length={MIDRIB_LENGTH}
                  from={start + MIDRIB_OFFSET}
                  to={start + MIDRIB_OFFSET + MIDRIB_SPAN}
                  progress={progress}
                  fillProgress={fillProgress}
                  color={color}
                  strokeWidth={MIDRIB_WIDTH}
                />
                {showVeins && (
                  <DrawnPath
                    d={VEINS_D}
                    length={VEINS_LENGTH}
                    from={start + VEINS_OFFSET}
                    to={start + VEINS_OFFSET + VEINS_SPAN}
                    progress={progress}
                    fillProgress={fillProgress}
                    color={color}
                    strokeWidth={VEIN_WIDTH}
                  />
                )}
              </G>
            );
          })}
        </Svg>
      </Animated.View>

      <View style={styles.word} accessibilityLabel="SYSDE" accessible>
        {WORD.map((letter, index) => (
          <Animated.View key={`${letter}-${index}`} entering={riseIn(WORD_DELAY + index * WORD_STEP)}>
            <ThemedText
              style={[styles.letter, { color, fontSize: letterSize, lineHeight: letterSize * 1.15 }]}>
              {letter}
            </ThemedText>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'center',
    alignItems: 'center',
  },
  word: {
    flexDirection: 'row',
  },
  letter: {
    fontWeight: '800',
    letterSpacing: 1,
    marginHorizontal: 1,
  },
});
