import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { DetailHeader } from '@/components/detail-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export default function ProgrammeScreen() {
  const router = useRouter();

  return (
    <ThemedView style={styles.root}>
      <DetailHeader
        title="Programme d'activités"
        icon={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
        onBack={() => router.back()}
      />
      <ThemedView style={styles.placeholder}>
        <ThemedText themeColor="textSecondary">Écran à venir.</ThemedText>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
});
