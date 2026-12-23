import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { toast } from 'sonner-native';

import { PlantationSectionDrawer } from '@/components/plantation-section-controls';
import { PlantationSessionsCard } from '@/components/plantation-sessions-card';
import { ScopeSelector } from '@/components/scope-selector';
import { SectionHeading } from '@/components/section-heading';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { Spacing } from '@/constants/theme';
import {
  CONFORMITY_SECTIONS,
  type ConformityPlantation,
  findConformitySection,
  findConformityVillage,
  grantConformityAccess,
} from '@/data/conformity';
import { useTheme } from '@/hooks/use-theme';
import { parseCalendarDate } from '@/lib/date';
import { checkOnSite } from '@/lib/on-site-check';

type Picker = 'section' | 'village' | null;

export default function ConformityScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [sectionId, setSectionId] = useState<string>();
  const [villageId, setVillageId] = useState<string>();
  const [picker, setPicker] = useState<Picker>(null);
  const [checkingId, setCheckingId] = useState<string>();
  const section = findConformitySection(sectionId);
  const village = findConformityVillage(sectionId, villageId);
  const pickerOptions = picker === 'section'
    ? CONFORMITY_SECTIONS.map((item) => ({ id: item.id, shortName: item.name, itemCount: item.villages.length }))
    : section?.villages.map((item) => ({ id: item.id, shortName: item.name, itemCount: item.plantations.length })) ?? [];

  // The position is checked before the session opens: off site, the agent
  // stays on this list with the reason, as the specification requires.
  async function openSession(plantation: ConformityPlantation, sessionId: string) {
    if (checkingId) return;
    setCheckingId(sessionId);
    const result = await checkOnSite(plantation);
    setCheckingId(undefined);
    if (!result.ok) {
      toast.error(result.title, { description: result.description });
      return;
    }
    grantConformityAccess(sessionId);
    router.push({ pathname: '/activities/plantation/conformite/session', params: { session: sessionId } });
  }

  return (
    <TrainingPage eyebrow="VISITE DE PLANTATION" title="Visite de conformité" hint="Choisissez la plantation à contrôler">
      <ScopeSelector
        label="SECTION"
        value={section?.name}
        placeholder="Choisir une section"
        hint={section ? section.lotName : 'Première étape'}
        icon={{ ios: 'map.fill', android: 'map' }}
        onPress={() => setPicker('section')}
      />
      <ScopeSelector
        label="VILLAGE"
        value={village?.name}
        placeholder="Choisir un village"
        hint={village ? `${village.plantations.length} plantation${village.plantations.length > 1 ? 's' : ''} disponible${village.plantations.length > 1 ? 's' : ''}` : 'Choisissez d’abord une section'}
        icon={{ ios: 'mappin.and.ellipse', android: 'location_on' }}
        onPress={() => setPicker('village')}
        disabled={!section}
      />

      {village ? (
        <>
          <SectionHeading title="Plantations" hint={`${village.plantations.length} disponible${village.plantations.length > 1 ? 's' : ''}`} />
          {village.plantations.map((plantation) => (
            <PlantationSessionsCard
              key={plantation.id}
              name={plantation.name}
              detail={`Planteur : ${plantation.planteur}`}
              sessions={plantation.sessions.map((session) => ({
                id: session.id,
                name: session.name,
                date: parseCalendarDate(session.dueDate),
                done: session.reported,
                status: session.reported ? 'Rapport de conformité établi' : 'Visite de conformité à faire',
              }))}
              checkingId={checkingId}
              onOpenSession={(sessionId) => openSession(plantation, sessionId)}
            />
          ))}
        </>
      ) : (
        <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView name={{ ios: 'tree.fill', android: 'park' }} size={28} tintColor={theme.primary} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            Choisissez une section et un village pour afficher les plantations.
          </ThemedText>
        </View>
      )}

      {picker && (
        <PlantationSectionDrawer
          sections={pickerOptions}
          selectedId={picker === 'section' ? sectionId ?? '' : villageId ?? ''}
          onSelect={(selectedId) => {
            if (picker === 'section') { setSectionId(selectedId); setVillageId(undefined); }
            else setVillageId(selectedId);
            setPicker(null);
          }}
          onClose={() => setPicker(null)}
          title={picker === 'section' ? 'Choisir une section' : 'Choisir un village'}
          itemName={picker === 'section' ? 'village' : 'plantation'}
          optionIcon={picker === 'section' ? { ios: 'map.fill', android: 'map' } : { ios: 'mappin.and.ellipse', android: 'location_on' }}
          closeAccessibilityLabel={picker === 'section' ? 'Fermer le choix de section' : 'Fermer le choix de village'}
        />
      )}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  empty: { minHeight: 150, borderRadius: 20, padding: Spacing.four, alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  emptyText: { textAlign: 'center' },
});
