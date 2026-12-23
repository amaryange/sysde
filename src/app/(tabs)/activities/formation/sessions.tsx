import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/list-card';
import { PlantationSectionDrawer } from '@/components/plantation-section-controls';
import { SectionHeading } from '@/components/section-heading';
import { SessionCard } from '@/components/session-card';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { trainingBannerImage } from '@/constants/illustrations';
import { VisitStatusTabs, type VisitStatusTab } from '@/components/visit-status-tabs';
import { Spacing } from '@/constants/theme';
import {
  findTrainingLot,
  isTrainingKind,
  TRAINING_LOTS,
  TRAINING_SESSIONS,
  trainingKindLabel,
} from '@/data/training';
import { useTheme } from '@/hooks/use-theme';
import { formatShortDate, parseCalendarDate } from '@/lib/date';

export default function TrainingSessionsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { kind: kindParam } = useLocalSearchParams<{ kind?: string }>();
  const kind = isTrainingKind(kindParam) ? kindParam : 'initial';
  const [lotId, setLotId] = useState<string>();
  const [pickerOpen, setPickerOpen] = useState(false);
  const lot = findTrainingLot(lotId);
  const sessions = TRAINING_SESSIONS.filter((session) => session.kind === kind && session.lotId === lotId);
  const lotOptions = TRAINING_LOTS.map((option) => ({
    id: option.id,
    shortName: option.name,
    itemCount: TRAINING_SESSIONS.filter((session) => session.kind === kind && session.lotId === option.id).length,
  }));

  // Only the initial training is followed to completion; recycling sessions
  // stay a plain dated list.
  const tracksStatus = kind === 'initial';
  const [statusTab, setStatusTab] = useState<VisitStatusTab>('pending');
  const pendingSessions = sessions.filter((session) => session.status === 'pending');
  const doneSessions = sessions.filter((session) => session.status === 'done');
  const visibleSessions = statusTab === 'pending' ? pendingSessions : doneSessions;

  function openSession(sessionId: string) {
    router.push({ pathname: '/activities/formation/session', params: { session: sessionId } });
  }

  return (
    <TrainingPage
      eyebrow="FORMATION À LA SAIGNÉE"
      title={trainingKindLabel(kind)}
      hint="Choisissez un lot, puis une session"
      image={trainingBannerImage(kind)}>
      <View style={styles.group}>
        <ThemedText type="smallBold" themeColor="primary" style={styles.fieldLabel}>LOT</ThemedText>
        <Pressable
          onPress={() => setPickerOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={lot ? `Lot sélectionné : ${lot.name}. Changer de lot` : 'Sélectionner un lot'}
          style={({ pressed }) => [
            styles.lotSelector,
            { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.75 : 1 },
          ]}>
          <View style={[styles.lotIcon, { backgroundColor: `${theme.primary}1F` }]}>
            <SymbolView name={{ ios: 'square.stack.3d.up.fill', android: 'layers' }} size={21} tintColor={theme.primary} />
          </View>
          <View style={styles.lotText}>
            <ThemedText type="smallBold">{lot?.name ?? 'Sélectionner un lot'}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {lot ? `${sessions.length} session${sessions.length > 1 ? 's' : ''} disponible${sessions.length > 1 ? 's' : ''}` : 'Étape requise avant de choisir une session'}
            </ThemedText>
          </View>
          <SymbolView name={{ ios: 'chevron.up.chevron.down', android: 'unfold_more' }} size={20} tintColor={theme.textSecondary} />
        </Pressable>
      </View>

      {lot && tracksStatus ? (
        <View style={styles.group}>
          <VisitStatusTabs
            value={statusTab}
            pendingCount={pendingSessions.length}
            doneCount={doneSessions.length}
            onChange={setStatusTab}
            labels={{ pending: 'À faire', done: 'Réalisées' }}
          />
          {visibleSessions.length > 0 ? visibleSessions.map((session) => (
            <SessionCard key={session.id} session={session} onPress={() => openSession(session.id)} />
          )) : (
            <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
              {statusTab === 'pending'
                ? 'Aucune formation à faire pour ce lot.'
                : 'Aucune formation réalisée pour ce lot.'}
            </ThemedText>
          )}
        </View>
      ) : lot ? (
        <View style={styles.group}>
          <SectionHeading title="Sessions" hint={`${sessions.length} disponible${sessions.length > 1 ? 's' : ''}`} />
          {sessions.length > 0 ? sessions.map((session) => (
            <ListCard
              key={session.id}
              title={session.name}
              subtitle={`Du ${formatShortDate(parseCalendarDate(session.startDate))} au ${formatShortDate(parseCalendarDate(session.endDate))}`}
              icon={{ ios: 'calendar', android: 'event' }}
              onPress={() => openSession(session.id)}
            />
          )) : (
            <ThemedText type="small" themeColor="textSecondary">
              Aucune session n’est disponible pour ce lot.
            </ThemedText>
          )}
        </View>
      ) : (
        <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView name={{ ios: 'calendar.badge.clock', android: 'event' }} size={28} tintColor={theme.primary} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            Sélectionnez un lot pour afficher ses sessions de formation.
          </ThemedText>
        </View>
      )}

      {pickerOpen && (
        <PlantationSectionDrawer
          sections={lotOptions}
          selectedId={lotId ?? ''}
          onSelect={(selectedLotId) => {
            setLotId(selectedLotId);
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
          title="Choisir un lot"
          itemName="session"
          optionIcon={{ ios: 'square.stack.3d.up.fill', android: 'layers' }}
          closeAccessibilityLabel="Fermer le choix de lot"
        />
      )}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  fieldLabel: { letterSpacing: 1 },
  lotSelector: { minHeight: 76, borderRadius: 20, padding: Spacing.three, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  lotIcon: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  lotText: { flex: 1, gap: Spacing.half },
  empty: { minHeight: 150, borderRadius: 20, alignItems: 'center', justifyContent: 'center', padding: Spacing.four, gap: Spacing.two },
  emptyText: { textAlign: 'center' },
});
