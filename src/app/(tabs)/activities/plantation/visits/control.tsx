import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { FilterStrip, type FilterOption } from '@/components/filter-strip';
import { LinearProgressBar } from '@/components/linear-progress-bar';
import { PlantationBanner } from '@/components/plantation-banner';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { findPlantationVisit } from '@/data/plantation-visits';
import {
  getWrittenControlParticipants,
  type WrittenControlParticipant,
  type WrittenControlResult,
} from '@/data/written-control-participants';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { riseIn } from '@/lib/motion';

type ParticipantFilter = 'all' | 'pending' | 'done';

function getInitials(name: string) {
  return name
    .replace("'", ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function ResultPill({ result }: { result?: WrittenControlResult }) {
  const theme = useTheme();
  const color = result === 'good' ? theme.primary : result === 'bad' ? theme.statusPending : theme.statusLate;
  const label = result === 'good' ? 'Bon' : result === 'bad' ? 'Mauvais' : 'À contrôler';

  return (
    <View style={[styles.resultPill, { backgroundColor: `${color}1F` }]}>
      <SymbolView
        name={
          result === 'good'
            ? { ios: 'checkmark', android: 'check' }
            : result === 'bad'
              ? { ios: 'xmark', android: 'close' }
              : { ios: 'clock.fill', android: 'schedule' }
        }
        size={11}
        tintColor={color}
      />
      <ThemedText
        type="smallBold"
        numberOfLines={1}
        style={[styles.resultText, { color }]}>
        {label}
      </ThemedText>
    </View>
  );
}

function ParticipantRow({
  participant,
  onPress,
}: {
  participant: WrittenControlParticipant;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${participant.name}, ${participant.role}, ${participant.result === 'good' ? 'Bon' : participant.result === 'bad' ? 'Mauvais' : 'À contrôler'}`}
      accessibilityHint="Ouvre le contrôle écrit du participant"
      style={({ pressed }) => [
        styles.participantRow,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.avatar, { backgroundColor: theme.leafMuted }]}>
        <ThemedText type="smallBold" style={{ color: theme.primary }}>
          {getInitials(participant.name)}
        </ThemedText>
      </View>

      <View style={styles.participantCopy}>
        <ThemedText type="smallBold" numberOfLines={1} style={styles.participantName}>
          {participant.name}
        </ThemedText>
        <View style={styles.participantMeta}>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
            {participant.role} · {participant.reference}
          </ThemedText>
        </View>
      </View>

      <ResultPill result={participant.result} />

      <SymbolView
        name={{ ios: 'chevron.right', android: 'chevron_right' }}
        size={17}
        tintColor={theme.textSecondary}
      />
    </Pressable>
  );
}

function EmptyParticipants({ hasQuery }: { hasQuery: boolean }) {
  const theme = useTheme();

  return (
    <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.leafMuted }]}>
        <SymbolView
          name={{ ios: 'person.crop.circle.badge.questionmark', android: 'person_search' }}
          size={28}
          tintColor={theme.primary}
        />
      </View>
      <ThemedText type="smallBold">
        {hasQuery ? 'Aucun participant trouvé' : 'Aucun participant dans cette catégorie'}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
        {hasQuery
          ? 'Modifiez la recherche pour afficher davantage de résultats.'
          : 'Essayez un autre filtre pour consulter les participants.'}
      </ThemedText>
    </View>
  );
}

export default function WrittenControlParticipantsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const isTablet = useIsTablet();
  const params = useLocalSearchParams<{ plantation?: string; section?: string }>();
  const { plantation, section } = findPlantationVisit(params.section, params.plantation);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ParticipantFilter>('all');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [participants, setParticipants] = useState(getWrittenControlParticipants);

  useFocusEffect(
    useCallback(() => {
      setParticipants(getWrittenControlParticipants());
    }, []),
  );

  const completedCount = participants.filter((participant) => participant.result).length;
  const progress = Math.round((completedCount / participants.length) * 100);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredParticipants = participants.filter((participant) => {
    const matchesQuery = [participant.name, participant.role, participant.reference]
      .join(' ')
      .toLowerCase()
      .includes(normalizedQuery);
    const matchesFilter =
      filter === 'all' ||
      (filter === 'pending' && !participant.result) ||
      (filter === 'done' && Boolean(participant.result));

    return matchesQuery && matchesFilter;
  }).sort((left, right) => Number(Boolean(left.result)) - Number(Boolean(right.result)));

  const filterOptions: readonly FilterOption<ParticipantFilter>[] = [
    {
      key: 'all',
      label: `Tous · ${participants.length}`,
      icon: { ios: 'person.2.fill', android: 'groups' },
    },
    {
      key: 'pending',
      label: `À contrôler · ${participants.length - completedCount}`,
      icon: { ios: 'clock.fill', android: 'schedule' },
    },
    {
      key: 'done',
      label: `Contrôlés · ${completedCount}`,
      icon: { ios: 'checkmark.circle.fill', android: 'check_circle' },
    },
  ];

  function handleParticipantPress(participant: WrittenControlParticipant) {
    router.push({
      pathname: '/activities/plantation/visits/participant-control',
      params: {
        participant: participant.id,
        plantation: plantation?.id ?? '',
        section: section?.id ?? '',
      },
    });
  }

  const plantationName = (plantation?.name ?? 'Plantation').replaceAll('_', ' ');

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      <PlantationBanner
        eyebrow="VISITE DE PLANTATION"
        title="Contrôle écrit"
        hint={`${plantationName} · ${section?.shortName ?? 'Section non renseignée'}`}
        onBack={() => router.back()}
        scene="releve"
      />

      <View style={[styles.body, isTablet && styles.bodyTablet]}>
        <Animated.View entering={riseIn(60)} style={styles.progressBlock}>
          <View style={styles.progressHeading}>
            <ThemedText type="smallBold">Progression des contrôles</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {progress}%
            </ThemedText>
          </View>
          <LinearProgressBar
            progress={progress}
            color={theme.primary}
            trackColor={theme.backgroundSelected}
            height={6}
          />
        </Animated.View>

        <Animated.View entering={riseIn(100)}>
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
              placeholder="Rechercher un participant"
              placeholderTextColor={theme.textSecondary}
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
        </Animated.View>

        <Animated.View entering={riseIn(140)}>
          <FilterStrip options={filterOptions} value={filter} onChange={setFilter} />
        </Animated.View>

        <ScrollView
          style={styles.results}
          contentContainerStyle={[styles.resultsContent, { paddingBottom: BottomTabInset + Spacing.four }]}
          showsVerticalScrollIndicator={filteredParticipants.length > 4}
          keyboardShouldPersistTaps="handled">
          {filteredParticipants.length > 0 ? (
            <View style={styles.participantList}>
              {filteredParticipants.map((participant, index) => (
                <Animated.View key={participant.id} entering={riseIn(180 + index * 45)}>
                  <ParticipantRow
                    participant={participant}
                    onPress={() => handleParticipantPress(participant)}
                  />
                </Animated.View>
              ))}
            </View>
          ) : (
            <EmptyParticipants hasQuery={normalizedQuery.length > 0} />
          )}
        </ScrollView>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  bodyTablet: { maxWidth: 760 },
  progressBlock: { gap: Spacing.two },
  progressHeading: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.two },
  searchField: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1.5,
    borderRadius: 18,
    paddingHorizontal: Spacing.three,
  },
  searchInput: { flex: 1, minWidth: 0, fontSize: 15 },
  results: { flex: 1, minHeight: 0, marginHorizontal: -Spacing.four },
  resultsContent: { paddingHorizontal: Spacing.four },
  participantList: { gap: Spacing.two },
  participantRow: {
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: 20,
    padding: Spacing.three,
  },
  pressed: { opacity: 0.7 },
  avatar: {
    width: 48,
    height: 48,
    flexShrink: 0,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  participantCopy: { flex: 1, minWidth: 0, gap: Spacing.one },
  participantName: { flex: 1 },
  participantMeta: { flexDirection: 'row', alignItems: 'center' },
  resultPill: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  resultText: { fontSize: 10, lineHeight: 13 },
  empty: {
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 22,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { maxWidth: 300, textAlign: 'center' },
});
