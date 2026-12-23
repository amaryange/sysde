import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { PrimaryButton } from './primary-button';
import { ThemedText } from './themed-text';

/**
 * Shown once the access granted at session opening has lapsed. The position is
 * only checked when a session is chosen, so the way back in is that list.
 */
export function InSituAccessRequired() {
  const router = useRouter();
  const theme = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      <SymbolView name={{ ios: 'location.slash', android: 'location_off' }} size={28} tintColor={theme.statusPending} />
      <ThemedText type="smallBold">Accès expiré</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.message}>
        Rouvrez la session depuis la liste des plantations : votre position sera vérifiée à nouveau.
      </ThemedText>
      <PrimaryButton
        label="Revenir aux sessions"
        onPress={() => router.dismissTo('/activities/formation/in-situ')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, padding: Spacing.four, gap: Spacing.two, alignItems: 'center' },
  message: { textAlign: 'center' },
});
