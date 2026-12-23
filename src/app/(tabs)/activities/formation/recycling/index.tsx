import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ListCard } from '@/components/list-card';
import { PlantationSectionDrawer } from '@/components/plantation-section-controls';
import { ScopeSelector } from '@/components/scope-selector';
import { SectionHeading } from '@/components/section-heading';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { trainingBannerImage } from '@/constants/illustrations';
import { Spacing } from '@/constants/theme';
import { findRecyclingMonitor, RECYCLING_MONITORS } from '@/data/recycling';
import { currentRecyclingSession } from '@/data/training';
import { useTheme } from '@/hooks/use-theme';
import { formatDateRange, parseCalendarDate } from '@/lib/date';

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? 's' : ''}`;

/** This year's recycling period, or a note that none is planned. */
function periodLabel(groupId: string) {
  const session = currentRecyclingSession(groupId);
  if (!session) return `Aucun recyclage en ${new Date().getFullYear()}`;
  return formatDateRange(parseCalendarDate(session.startDate), parseCalendarDate(session.endDate));
}

type Picker = 'monitor' | 'section';

/** Recycling: a monitor, one of his sections, then the groups recycled there. */
export default function RecyclingScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [monitorId, setMonitorId] = useState<string>();
  const [sectionId, setSectionId] = useState<string>();
  const [picker, setPicker] = useState<Picker>();

  const monitor = findRecyclingMonitor(monitorId);
  const section = monitor?.sections.find((item) => item.id === sectionId);

  function selectMonitor(id: string) {
    const next = findRecyclingMonitor(id);
    setMonitorId(id);
    // A monitor with a single section leaves nothing to choose.
    setSectionId(next?.sections.length === 1 ? next.sections[0].id : undefined);
    setPicker(undefined);
  }

  return (
    <TrainingPage
      eyebrow="FORMATION À LA SAIGNÉE"
      title="Recyclage des saigneurs"
      hint="Choisissez un moniteur, une section puis un groupe"
      image={trainingBannerImage('recycling')}>
      <ScopeSelector
        label="MONITEUR"
        value={monitor?.name}
        placeholder="Choisir un moniteur"
        hint={monitor ? plural(monitor.sections.length, 'section') : 'Première étape'}
        icon={{ ios: 'person.crop.circle', android: 'account_circle' }}
        onPress={() => setPicker('monitor')}
      />
      <ScopeSelector
        label="SECTION"
        value={section?.name}
        placeholder="Choisir une section"
        hint={section ? section.lotName : monitor ? 'Deuxième étape' : 'Choisissez d’abord un moniteur'}
        icon={{ ios: 'map.fill', android: 'map' }}
        onPress={() => setPicker('section')}
        disabled={!monitor}
      />

      {section ? (
        <View style={styles.group}>
          <SectionHeading title="Groupes" hint={plural(section.groups.length, 'groupe')} />
          {section.groups.map((group) => (
            <ListCard
              key={group.id}
              title={group.name}
              subtitle={`${plural(group.saigneurs.length, 'saigneur')} · ${periodLabel(group.id)}`}
              icon={{ ios: 'person.3.fill', android: 'groups' }}
              onPress={() => router.push({ pathname: '/activities/formation/recycling/group', params: { group: group.id } })}
            />
          ))}
        </View>
      ) : (
        <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView name={{ ios: 'person.3.fill', android: 'groups' }} size={28} tintColor={theme.primary} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            {monitor
              ? 'Choisissez une section pour afficher ses groupes.'
              : 'Choisissez un moniteur pour afficher ses sections et ses groupes.'}
          </ThemedText>
        </View>
      )}

      {picker === 'monitor' && (
        <PlantationSectionDrawer
          sections={RECYCLING_MONITORS.map((item) => ({ id: item.id, shortName: item.name, itemCount: item.sections.length }))}
          selectedId={monitorId ?? ''}
          onSelect={selectMonitor}
          onClose={() => setPicker(undefined)}
          title="Choisir un moniteur"
          itemName="section"
          optionIcon={{ ios: 'person.crop.circle', android: 'account_circle' }}
          closeAccessibilityLabel="Fermer le choix de moniteur"
        />
      )}
      {picker === 'section' && monitor && (
        <PlantationSectionDrawer
          sections={monitor.sections.map((item) => ({ id: item.id, shortName: item.name, itemCount: item.groups.length }))}
          selectedId={sectionId ?? ''}
          onSelect={(id) => { setSectionId(id); setPicker(undefined); }}
          onClose={() => setPicker(undefined)}
          title="Choisir une section"
          itemName="groupe"
          optionIcon={{ ios: 'map.fill', android: 'map' }}
          closeAccessibilityLabel="Fermer le choix de section"
        />
      )}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  empty: { minHeight: 150, borderRadius: 20, padding: Spacing.four, alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  emptyText: { textAlign: 'center' },
});
