import { Image } from 'expo-image';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HEVEA = require('@/assets/images/hevea_bg.png');

/** Intrinsic size of the cut-out photo, used to keep it undistorted. */
const SOURCE_RATIO = 554 / 450;

type LeafDecorationProps = {
  corner: 'topRight' | 'bottomLeft';
  /** Width in px; height follows the photo's own ratio. */
  width?: number;
  opacity?: number;
  style?: ViewStyle;
};

/**
 * The leaf bleeds off the side edge only, so it still reads as continuing past
 * the screen rather than as a sticker dropped in the angle. Overhanging
 * vertically as well cut visibly into the leaflets, so the block axis sits
 * flush against the safe area instead.
 */
const OVERHANG_BLOCK = 0;
const OVERHANG_INLINE = -0.28;
const ROTATION = 22;

export function LeafCluster({ corner, width = 280, opacity = 0.45, style }: LeafDecorationProps) {
  const insets = useSafeAreaInsets();
  const isBottomLeft = corner === 'bottomLeft';
  const height = width / SOURCE_RATIO;
  const block = height * OVERHANG_BLOCK;
  const inline = width * OVERHANG_INLINE;

  return (
    <View
      pointerEvents="none"
      // Clipped to the safe area rather than the screen: the leaf overhangs,
      // and without this it would be cropped behind the status bar instead of
      // stopping cleanly below it.
      style={[
        styles.container,
        { top: insets.top, bottom: insets.bottom, left: insets.left, right: insets.right },
        style,
      ]}>
      <Image
        source={HEVEA}
        contentFit="contain"
        style={[
          styles.leaf,
          {
            width,
            height,
            opacity,
            top: isBottomLeft ? undefined : block,
            bottom: isBottomLeft ? block : undefined,
            left: isBottomLeft ? inline : undefined,
            right: isBottomLeft ? undefined : inline,
            transform: [{ rotate: `${isBottomLeft ? ROTATION + 180 : ROTATION}deg` }],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    overflow: 'hidden',
  },
  leaf: {
    position: 'absolute',
  },
});
