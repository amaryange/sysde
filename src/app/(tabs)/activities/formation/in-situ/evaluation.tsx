import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { InSituAccessRequired } from '@/components/in-situ-access-required';
import { LinearProgressBar } from '@/components/linear-progress-bar';
import { ListCard } from '@/components/list-card';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { IN_SITU_BANNER_IMAGE } from '@/constants/illustrations';
import { Spacing } from '@/constants/theme';
import { findInSituSession, getInSituEvaluation, hasInSituAccess, inSituProgress, presentSaigneurs, refreshInSituAccess } from '@/data/in-situ';
import { evaluationResult } from '@/data/training';
import { useTheme } from '@/hooks/use-theme';

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').trim();
}

export default function InSituEvaluationScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const data = useMemo(() => findInSituSession(sessionParam), [sessionParam]);
  const sessionId = data?.session.id ?? '';
  const [allowed, setAllowed] = useState(() => hasInSituAccess(sessionId));
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [progress, setProgress] = useState(() => data ? inSituProgress(data.session) : undefined);
  const searchTerm = normalizeSearch(query);
  // Only saigneurs marked present are evaluated, so the others are left out.
  const present = data ? presentSaigneurs(data.session) : [];
  const people = present.filter((person) =>
    !searchTerm || normalizeSearch(`${person.name} ${person.reference}`).includes(searchTerm),
  );

  useFocusEffect(useCallback(() => {
    setAllowed(hasInSituAccess(sessionId));
    if (data) setProgress(inSituProgress(data.session));
  }, [data, sessionId]));

  return (
    <TrainingPage eyebrow="PERFECTIONNEMENT IN SITU" title="Évaluation" hint={data?.session.name} image={IN_SITU_BANNER_IMAGE}>
      {data && progress ? !allowed ? <InSituAccessRequired /> : progress.present === 0 ? (
        <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView name={{ ios: 'person.badge.clock', android: 'how_to_reg' }} size={28} tintColor={theme.primary} />
          <ThemedText type="smallBold">Aucun saigneur présent</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            Pointez les présences dans la liste Saigneur : seuls les saigneurs présents sont évalués.
          </ThemedText>
        </View>
      ) : (
        <>
          <View style={styles.progressBlock}>
            <View style={styles.progressHeading}>
              <ThemedText style={styles.heading}>Avancement</ThemedText>
              <ThemedText type="smallBold" themeColor="primary">{progress.evaluated}/{progress.present}</ThemedText>
            </View>
            <LinearProgressBar progress={progress.evaluated / progress.present * 100} color={theme.primary} trackColor={theme.backgroundSelected} />
            <ThemedText type="small" themeColor="textSecondary">
              {`${progress.present} saigneur${progress.present > 1 ? 's' : ''} présent${progress.present > 1 ? 's' : ''} sur ${progress.total} à évaluer.`}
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
            const evaluation = getInSituEvaluation(data.session.id, person.id);
            const result = evaluation && evaluationResult(evaluation.answers);
            const status = result === 'acquired' ? 'Acquis' : result === 'review' ? 'À renforcer' : 'À évaluer';
            return (
              <ListCard
                key={person.id}
                title={person.name}
                subtitle={`${status} · ${person.reference}`}
                icon={{ ios: 'person.crop.circle', android: 'account_circle' }}
                onPress={() => {
                  if (!refreshInSituAccess(data.session.id)) { setAllowed(false); return; }
                  router.push({ pathname: '/activities/formation/in-situ/evaluate', params: { session: data.session.id, saigneur: person.id } });
                }}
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
        <ThemedText themeColor="textSecondary">Cette session n’est pas disponible.</ThemedText>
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
