import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type PlantationCaptureHeaderProps = {
  title: string;
  areaLabel: string;
  accuracyLabel: string;
  onBack: () => void;
};

export function PlantationCaptureHeader({ title, areaLabel, accuracyLabel, onBack }: PlantationCaptureHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { backgroundColor: theme.primary, paddingTop: insets.top + Spacing.two }]}>
      <Pressable
        onPress={onBack}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Retour"
        style={styles.backButton}>
        <SymbolView
          name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
          size={22}
          tintColor={theme.onPrimary}
        />
      </Pressable>

      <ThemedText type="smallBold" numberOfLines={1} style={[styles.title, { color: theme.onPrimary }]}>
        {title.toUpperCase()}
      </ThemedText>

      <View style={styles.stats}>
        <ThemedText type="small" numberOfLines={1} style={[styles.statText, { color: theme.onPrimary }]}>
          Superficie : {areaLabel}
        </ThemedText>
        <ThemedText type="small" numberOfLines={1} style={[styles.statText, { color: theme.onPrimary }]}>
          Précision : {accuracyLabel}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  backButton: {
    padding: Spacing.half,
  },
  title: {
    flex: 1,
    fontSize: 18,
    lineHeight: 24,
  },
  stats: {
    alignItems: 'flex-end',
    gap: Spacing.half,
  },
  statText: {
    fontSize: 13,
    opacity: 0.95,
  },
});
