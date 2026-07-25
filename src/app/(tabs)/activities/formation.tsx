import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { DetailHeader } from '@/components/detail-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export default function FormationScreen() {
  const router = useRouter();

  return (
    <ThemedView style={styles.root}>
      <DetailHeader
        title="Formation à la saignée"
        icon={{ ios: 'graduationcap.fill', android: 'school', web: 'school' }}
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
