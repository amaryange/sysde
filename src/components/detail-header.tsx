import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type DetailHeaderProps = {
  title: string;
  icon: SymbolViewProps['name'];
  onBack: () => void;
};

export function DetailHeader({ title, icon, onBack }: DetailHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { backgroundColor: theme.primary, paddingTop: insets.top + Spacing.three }]}>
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

      <ThemedText type="subtitle" style={[styles.title, { color: theme.onPrimary }]}>
        {title}
      </ThemedText>

      <SymbolView name={icon} size={40} tintColor={theme.onPrimary} style={styles.icon} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
    borderBottomLeftRadius: 56,
    borderBottomRightRadius: 56,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  title: {
    textAlign: 'center',
  },
  icon: {
    marginTop: Spacing.one,
  },
});
