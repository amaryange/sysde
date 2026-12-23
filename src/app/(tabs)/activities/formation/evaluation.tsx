import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { LinearProgressBar } from '@/components/linear-progress-bar';
import { ListCard } from '@/components/list-card';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { trainingBannerImage } from '@/constants/illustrations';
import { Spacing } from '@/constants/theme';
import {
  attendanceDayCount,
  evaluableParticipants,
  evaluationOpensOn,
  evaluationResult,
  findTrainingSession,
  getTrainingEvaluation,
  isEvaluationOpen,
  participantAttendance,
  trainingProgress,
} from '@/data/training';
import { useTheme } from '@/hooks/use-theme';
import { formatFullDate } from '@/lib/date';

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').trim();
}

export default function TrainingEvaluationScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const sessionId = sessionParam ?? '';
  const session = findTrainingSession(sessionId);
  const isRecycling = session?.kind === 'recycling';
  const noun = isRecycling ? 'saigneur' : 'participant';
  // A recycling lists only the saigneurs marked present; the initial training
  // its whole roster.
  const participants = evaluableParticipants(session);
  const [progress, setProgress] = useState(() => trainingProgress(sessionId));
  const [query, setQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchTerm = normalizeSearch(query);
  const filteredParticipants = searchTerm
    ? participants.filter((person) => normalizeSearch(`${person.name} ${person.reference}`).includes(searchTerm))
    : participants;

  useFocusEffect(useCallback(() => {
    setProgress(trainingProgress(sessionId));
  }, [sessionId]));

  return (
    <TrainingPage
      eyebrow={session?.name.toUpperCase() ?? 'FORMATION'}
      title="Évaluation"
      hint={isRecycling ? 'Saigneurs présents · choisissez un saigneur' : 'École sèche · choisissez un participant'}
      image={trainingBannerImage(session?.kind)}>
      {/* The session screen already locks the tile; this guards a direct link. */}
      {session && !isEvaluationOpen(session) ? (
        <ThemedText themeColor="textSecondary">
          {isRecycling
            ? `L’évaluation ouvrira le ${formatFullDate(evaluationOpensOn(session))}, premier jour du recyclage.`
            : `L’évaluation ouvrira le ${formatFullDate(evaluationOpensOn(session))}, après les ${attendanceDayCount(session)} jours de présence.`}
        </ThemedText>
      ) : session && participants.length === 0 ? (
        <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView name={{ ios: 'person.badge.clock', android: 'how_to_reg' }} size={28} tintColor={theme.primary} />
          <ThemedText type="smallBold">Aucun saigneur présent</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyHint}>
            Seuls les saigneurs présents sont évalués. Marquez d’abord leur présence dans « Liste de présence ».
          </ThemedText>
        </View>
      ) : session ? (
        <>
          <View style={styles.progressBlock}>
            <View style={styles.progressHeading}>
              <ThemedText style={styles.heading}>Avancement</ThemedText>
              <ThemedText type="smallBold" themeColor="primary">{progress.evaluated} / {progress.evaluable}</ThemedText>
            </View>
            <LinearProgressBar
              progress={progress.evaluable > 0 ? (progress.evaluated / progress.evaluable) * 100 : 0}
              color={theme.primary}
              trackColor={theme.backgroundSelected}
            />
          </View>
          <View
            style={[
              styles.searchField,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: isSearchFocused ? theme.primary : 'transparent',
              },
            ]}>
            <SymbolView
              name={{ ios: 'magnifyingglass', android: 'search' }}
              size={20}
              tintColor={isSearchFocused ? theme.primary : theme.textSecondary}
            />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={`Rechercher un ${noun}`}
              placeholderTextColor={theme.textSecondary}
              accessibilityLabel={`Rechercher un ${noun} par nom ou référence`}
              style={[styles.searchInput, { color: theme.text }]}
              returnKeyType="search"
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
            {query.length > 0 && (
              <Pressable
                onPress={() => setQuery('')}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Effacer la recherche">
                <SymbolView
                  name={{ ios: 'xmark.circle.fill', android: 'cancel' }}
                  size={20}
                  tintColor={theme.textSecondary}
                />
              </Pressable>
            )}
          </View>
          {filteredParticipants.map((person) => {
            const evaluation = getTrainingEvaluation(session.id, person.id);
            const result = evaluation && evaluationResult(evaluation.answers);
            const status = result === 'acquired' ? 'Acquis' : result === 'review' ? 'À renforcer' : 'À évaluer';
            const attended = participantAttendance(session.id, person.id);
            return (
              <ListCard
                key={person.id}
                title={person.name}
                subtitle={`${status} · présent ${attended} / ${attendanceDayCount(session)} jours`}
                icon={{ ios: 'person.crop.circle', android: 'account_circle' }}
                onPress={() => router.push({ pathname: '/activities/formation/evaluate', params: { session: session.id, participant: person.id } })}
              />
            );
          })}
          {filteredParticipants.length === 0 && (
            <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView name={{ ios: 'person.crop.circle.badge.questionmark', android: 'person_search' }} size={28} tintColor={theme.primary} />
              <ThemedText type="smallBold">{`Aucun ${noun} trouvé`}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.emptyHint}>
                Essayez un autre nom ou une autre référence.
              </ThemedText>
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
  empty: { minHeight: 142, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: Spacing.one, padding: Spacing.four },
  emptyHint: { textAlign: 'center' },
});
