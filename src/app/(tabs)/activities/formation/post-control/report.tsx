import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { LinearProgressBar } from '@/components/linear-progress-bar';
import { ListCard } from '@/components/list-card';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { Spacing } from '@/constants/theme';
import {
  agreementCount,
  findPostControlMonitor,
  getControllerAppraisal,
  getMonitorAppraisal,
  postControlProgress,
  presentPostControlSaigneurs,
} from '@/data/post-control';
import { DRY_SCHOOL_CRITERIA } from '@/data/training';
import { useTheme } from '@/hooks/use-theme';

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('fr').trim();
}

export default function PostControlReportScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { monitor: monitorParam } = useLocalSearchParams<{ monitor?: string }>();
  const monitor = findPostControlMonitor(monitorParam);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [progress, setProgress] = useState(() => monitor ? postControlProgress(monitor) : undefined);
  const searchTerm = normalizeSearch(query);
  // Only saigneurs marked present are controlled, so the others are left out.
  const people = (monitor ? presentPostControlSaigneurs(monitor) : []).filter((person) =>
    !searchTerm || normalizeSearch(`${person.name} ${person.reference}`).includes(searchTerm),
  );

  useFocusEffect(useCallback(() => {
    if (monitor) setProgress(postControlProgress(monitor));
  }, [monitor]));

  return (
    <TrainingPage eyebrow="CONTRÔLE POST-PERFECTIONNEMENT" title="Rapport" hint={monitor ? `${monitor.name} · ${monitor.lot}` : undefined}>
      {monitor && progress ? progress.present === 0 ? (
        <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView name={{ ios: 'person.badge.clock', android: 'how_to_reg' }} size={28} tintColor={theme.primary} />
          <ThemedText type="smallBold">Aucun saigneur présent</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            Pointez les présences dans la liste Saigneurs : seuls les saigneurs présents sont contrôlés.
          </ThemedText>
        </View>
      ) : (
        <>
          <View style={styles.progressBlock}>
            <View style={styles.progressHeading}>
              <ThemedText style={styles.heading}>Avancement</ThemedText>
              <ThemedText type="smallBold" themeColor="primary">{progress.controlled}/{progress.present}</ThemedText>
            </View>
            <LinearProgressBar progress={progress.controlled / progress.present * 100} color={theme.primary} trackColor={theme.backgroundSelected} />
            <ThemedText type="small" themeColor="textSecondary">
              Choisissez un saigneur présent pour comparer ses appréciations à celles du moniteur.
            </ThemedText>
          </View>

          <View style={[styles.searchField, { backgroundColor: theme.backgroundElement, borderColor: focused ? theme.primary : 'transparent' }]}>
            <SymbolView name={{ ios: 'magnifyingglass', android: 'search' }} size={20} tintColor={focused ? theme.primary : theme.textSecondary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Rechercher un saigneur"
              placeholderTextColor={theme.textSecondary}
              accessibilityLabel="Rechercher un saigneur par nom ou référence"
              style={[styles.searchInput, { color: theme.text }]}
              returnKeyType="search"
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Effacer la recherche">
                <SymbolView name={{ ios: 'xmark.circle.fill', android: 'cancel' }} size={20} tintColor={theme.textSecondary} />
              </Pressable>
            )}
          </View>

          {people.map((person) => {
            const controller = getControllerAppraisal(monitor.id, person.id);
            const monitorAppraisal = getMonitorAppraisal(monitor, person.id);
            const status = !controller
              ? 'À contrôler'
              : monitorAppraisal
                ? `${agreementCount(monitorAppraisal.answers, controller.answers)}/${DRY_SCHOOL_CRITERIA.length} concordants`
                : 'Contrôlé';
            return (
              <ListCard
                key={person.id}
                title={person.name}
                subtitle={`${status} · ${person.reference}`}
                icon={{ ios: 'person.crop.circle', android: 'account_circle' }}
                onPress={() => router.push({ pathname: '/activities/formation/post-control/evaluate', params: { monitor: monitor.id, saigneur: person.id } })}
              />
            );
          })}
          {people.length === 0 && (
            <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">Aucun saigneur trouvé</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">Essayez un autre nom ou une autre référence.</ThemedText>
            </View>
          )}
        </>
      ) : (
        <ThemedText themeColor="textSecondary">Ce moniteur n’est pas disponible.</ThemedText>
      )}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  progressBlock: { gap: Spacing.two, marginBottom: Spacing.one },
  progressHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '700' },
  searchField: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: Spacing.two, borderWidth: 1.5, borderRadius: 18, paddingHorizontal: Spacing.three },
  searchInput: { flex: 1, minWidth: 0, fontSize: 15 },
  empty: { minHeight: 120, borderRadius: 20, padding: Spacing.four, alignItems: 'center', justifyContent: 'center', gap: Spacing.one },
  emptyText: { textAlign: 'center' },
});
