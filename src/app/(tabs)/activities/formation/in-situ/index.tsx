import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useReducer, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { toast } from 'sonner-native';

import { PlantationSectionDrawer } from '@/components/plantation-section-controls';
import { PlantationSessionsCard } from '@/components/plantation-sessions-card';
import { ScopeSelector } from '@/components/scope-selector';
import { SectionHeading } from '@/components/section-heading';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { IN_SITU_BANNER_IMAGE } from '@/constants/illustrations';
import { Spacing } from '@/constants/theme';
import { findInSituSection, grantInSituAccess, IN_SITU_SECTIONS, isInSituDone, type InSituPlantation } from '@/data/in-situ';
import { useTheme } from '@/hooks/use-theme';
import { parseCalendarDate } from '@/lib/date';
import { checkOnSite } from '@/lib/on-site-check';

export default function InSituScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [sectionId, setSectionId] = useState<string>();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [checkingId, setCheckingId] = useState<string>();
  // Session statuses live in the prototype store, not in state: re-render on
  // return so a session completed meanwhile shows as done.
  const [, refresh] = useReducer((count: number) => count + 1, 0);
  useFocusEffect(useCallback(() => { refresh(); }, []));

  const section = findInSituSection(sectionId);
  // Every plantation of the section, the village kept as a detail of each.
  const plantations = section?.villages.flatMap((village) =>
    village.plantations.map((plantation) => ({ plantation, village })),
  ) ?? [];
  const sectionOptions = IN_SITU_SECTIONS.map((item) => ({
    id: item.id,
    shortName: item.name,
    itemCount: item.villages.reduce((count, village) => count + village.plantations.length, 0),
  }));

  // The position is checked as the session is chosen: off site, the agent
  // stays on this list with the reason.
  async function openSession(plantation: InSituPlantation, sessionId: string) {
    if (checkingId) return;
    setCheckingId(sessionId);
    const result = await checkOnSite(plantation);
    setCheckingId(undefined);
    if (!result.ok) {
      toast.error(result.title, { description: result.description });
      return;
    }
    grantInSituAccess(sessionId);
    router.push({ pathname: '/activities/formation/in-situ/session', params: { session: sessionId } });
  }

  return (
    <TrainingPage eyebrow="FORMATION À LA SAIGNÉE" title="Perfectionnement in situ" hint="Choisissez le lieu de la formation" image={IN_SITU_BANNER_IMAGE}>
      <ScopeSelector
        label="SECTION"
        value={section?.name}
        placeholder="Choisir une section"
        hint={section ? section.lotName : 'Première étape'}
        icon={{ ios: 'map.fill', android: 'map' }}
        onPress={() => setIsPickerOpen(true)}
      />

      {section ? (
        <>
          <SectionHeading title="Plantations" hint={`${plantations.length} disponible${plantations.length > 1 ? 's' : ''}`} />
          {plantations.map(({ plantation, village }) => (
            <PlantationSessionsCard
              key={plantation.id}
              name={plantation.name}
              detail={village.name}
              sessions={plantation.sessions.map((session) => {
                const done = isInSituDone(session);
                return {
                  id: session.id,
                  name: session.name,
                  date: parseCalendarDate(session.date),
                  done,
                  status: done ? 'Perfectionnement réalisé' : 'Perfectionnement à faire',
                };
              })}
              checkingId={checkingId}
              onOpenSession={(sessionId) => openSession(plantation, sessionId)}
            />
          ))}
        </>
      ) : (
        <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView name={{ ios: 'tree.fill', android: 'park' }} size={28} tintColor={theme.primary} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            Choisissez une section pour afficher les plantations.
          </ThemedText>
        </View>
      )}

      {isPickerOpen && (
        <PlantationSectionDrawer
          sections={sectionOptions}
          selectedId={sectionId ?? ''}
          onSelect={(selectedId) => {
            setSectionId(selectedId);
            setIsPickerOpen(false);
          }}
          onClose={() => setIsPickerOpen(false)}
        />
      )}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  empty: { minHeight: 150, borderRadius: 20, padding: Spacing.four, alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  emptyText: { textAlign: 'center' },
});
