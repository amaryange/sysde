import { Easing, Keyframe } from 'react-native-reanimated';

/**
 * Shared entrance motion: the element rises a short distance while fading in.
 *
 * Returns a fresh `Keyframe` on every call because `.delay()` mutates the
 * instance it is called on — a shared module-level keyframe would leave every
 * consumer with whichever delay was applied last, collapsing staggers.
 */
export function riseIn(delay = 0, distance = 14) {
  return new Keyframe({
    0: {
      opacity: 0,
      transform: [{ translateY: distance }],
    },
    100: {
      opacity: 1,
      transform: [{ translateY: 0 }],
      easing: Easing.out(Easing.cubic),
    },
  })
    .duration(380)
    .delay(delay);
}
