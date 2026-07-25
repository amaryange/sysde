import { StyleSheet, View } from 'react-native';

type LinearProgressBarProps = {
  progress: number;
  color: string;
  trackColor: string;
  height?: number;
};

export function LinearProgressBar({ progress, color, trackColor, height = 6 }: LinearProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <View style={[styles.track, { backgroundColor: trackColor, height, borderRadius: height / 2 }]}>
      <View style={[styles.fill, { backgroundColor: color, width: `${clamped}%`, borderRadius: height / 2 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
