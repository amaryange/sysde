import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type LeafClusterProps = {
  corner: 'topRight' | 'bottomLeft';
  tone: 'accent' | 'muted' | 'onPrimary';
  style?: ViewStyle;
};

const TONE_OPACITY: Record<LeafClusterProps['tone'], number> = {
  accent: 1,
  muted: 1,
  onPrimary: 0.22,
};

type LeafSpec = {
  size: number;
  rotate: string;
  top: number;
  left: number;
  opacity: number;
};

const LEAVES: LeafSpec[] = [
  { size: 132, rotate: '-8deg', top: -30, left: 40, opacity: 1 },
  { size: 108, rotate: '28deg', top: 10, left: 4, opacity: 0.85 },
  { size: 86, rotate: '62deg', top: 46, left: -18, opacity: 0.7 },
];

export function LeafCluster({ corner, tone, style }: LeafClusterProps) {
  const theme = useTheme();
  const color = tone === 'accent' ? theme.leafAccent : tone === 'muted' ? theme.leafMuted : theme.onPrimary;
  const toneOpacity = TONE_OPACITY[tone];
  const flip = corner === 'bottomLeft';

  return (
    <View
      pointerEvents="none"
      style={[styles.container, corner === 'topRight' ? styles.topRight : styles.bottomLeft, style]}>
      {LEAVES.map((leaf, index) => (
        <View
          key={index}
          style={[
            styles.leaf,
            {
              width: leaf.size,
              height: leaf.size,
              backgroundColor: color,
              opacity: leaf.opacity * toneOpacity,
              top: flip ? undefined : leaf.top,
              bottom: flip ? leaf.top : undefined,
              left: flip ? undefined : leaf.left,
              right: flip ? leaf.left : undefined,
              transform: [{ rotate: flip ? `${180}deg` : '0deg' }, { rotate: leaf.rotate }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: 180,
    height: 180,
  },
  topRight: {
    top: 0,
    right: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
  },
  leaf: {
    position: 'absolute',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 0,
    borderBottomLeftRadius: 999,
  },
});
