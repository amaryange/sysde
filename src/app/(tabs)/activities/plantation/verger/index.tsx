import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { BrandWash } from '@/components/brand-wash';
import { LinearProgressBar } from '@/components/linear-progress-bar';
import { PlantationBanner } from '@/components/plantation-banner';
import {
  PlantationSectionControls,
  PlantationSectionDrawer,
  type PlantationSectionOption,
} from '@/components/plantation-section-controls';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VergerStatusTabs, type VergerStatusTab } from '@/components/verger-status-tabs';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { riseIn } from '@/lib/motion';

type Verger = { name: string; village: string; numeroGeo: string | null };
type VergerSection = {
  id: string;
  shortName: string;
  vergers: readonly Verger[];
};

const SECTIONS: readonly VergerSection[] = [
  {
    id: 'modelis-01',
    shortName: 'MODELIS-01',
    vergers: [
      { name: 'PLANTATION RAVIN', village: 'VILLAGE_MODELIS_GIS', numeroGeo: null },
      { name: 'PLANTATION BLONDE', village: 'VILLAGE_MODELIS_GIS', numeroGeo: 'GEO-0231' },
    ],
  },
  {
    id: 'kouassikro-02',
    shortName: 'KOUASSIKRO-02',
    vergers: [
      { name: 'PLANTATION DYLAN DAB', village: 'VILLAGE_KOUASSIKRO', numeroGeo: null },
      { name: 'PLANTATION ESMEL AKPA', village: 'VILLAGE_KOUASSIKRO', numeroGeo: 'GEO-0198' },
    ],
  },
] as const;

function SummaryStat({
  color,
  value,
  label,
  plural = false,
}: {
  color: string;
  value: number;
  label: string;
  plural?: boolean;
}) {
  return (
    <View style={styles.summaryStat}>
      <View style={[styles.statDot, { backgroundColor: color }]} />
      <ThemedText type="smallBold">{value}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
        {plural ? 's' : ''}
      </ThemedText>
    </View>
  );
}

function VergerSummary({ located, total }: { located: number; total: number }) {
  const theme = useTheme();
  const progress = total > 0 ? Math.round((located / total) * 100) : 0;
  const remaining = total - located;

  return (
    <View style={[styles.summary, { backgroundColor: theme.backgroundElement }]}>
      <BrandWash />
      <View style={styles.summaryContent}>
        <View style={styles.summaryTop}>
          <View style={[styles.summaryIcon, { backgroundColor: `${theme.primary}1F` }]}>
            <SymbolView
              name={{ ios: 'location.fill', android: 'location_on' }}
              size={25}
              tintColor={theme.primary}
            />
          </View>
          <View style={styles.summaryCopy}>
            <ThemedText type="smallBold" style={styles.summaryTitle}>
              Progression de la géolocalisation
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {remaining > 0
                ? `${remaining} plantation${remaining > 1 ? 's' : ''} reste${remaining > 1 ? 'nt' : ''} à géolocaliser`
                : 'Toutes les plantations sont géolocalisées'}
            </ThemedText>
          </View>
          <ThemedText style={[styles.summaryPercent, { color: theme.primary }]}>
            {progress}%
          </ThemedText>
        </View>

        <LinearProgressBar
          progress={progress}
          color={theme.primary}
          trackColor={theme.backgroundSelected}
          height={7}
        />

        <View style={styles.summaryStats}>
          <SummaryStat color={theme.primary} value={located} label="Géolocalisée" plural={located > 1} />
          <View style={[styles.summaryDivider, { backgroundColor: theme.backgroundSelected }]} />
          <SummaryStat color={theme.statusLate} value={remaining} label="À géolocaliser" />
        </View>
      </View>
    </View>
  );
}

function VergerRow({ verger, onPress }: { verger: Verger; onPress: () => void }) {
  const theme = useTheme();
  const isLocated = verger.numeroGeo !== null;
  const statusColor = isLocated ? theme.primary : theme.statusLate;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${verger.name}. ${isLocated ? 'Géolocalisée' : 'À géolocaliser'}. Ouvrir le relevé GPS.`}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.rowPressed,
      ]}>
      <View style={[styles.vergerIcon, { backgroundColor: `${statusColor}1F` }]}>
        <SymbolView
          name={{ ios: 'mountain.2.fill', android: 'landscape' }}
          size={19}
          tintColor={statusColor}
        />
      </View>

      <View style={styles.rowBody}>
        <View style={styles.rowHeading}>
          <ThemedText type="smallBold" numberOfLines={1} style={styles.vergerName}>
            {verger.name.replaceAll('_', ' ')}
          </ThemedText>
          <View style={[styles.statusPill, { backgroundColor: `${statusColor}1F` }]}>
            <SymbolView
              name={
                isLocated
                  ? { ios: 'checkmark', android: 'check' }
                  : { ios: 'location.slash.fill', android: 'wrong_location' }
              }
              size={11}
              tintColor={statusColor}
            />
            <ThemedText
              type="smallBold"
              numberOfLines={1}
              style={[styles.statusText, { color: statusColor }]}>
              {isLocated ? 'Géolocalisée' : 'À géolocaliser'}
            </ThemedText>
          </View>
        </View>

        <View style={styles.metaRow}>
          <SymbolView
            name={{ ios: 'building.2.fill', android: 'location_city' }}
            size={13}
            tintColor={theme.textSecondary}
          />
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.metaText}>
            {verger.village.replaceAll('_', ' ')}
          </ThemedText>
        </View>

        <View style={styles.metaRow}>
          <SymbolView
            name={{ ios: 'number', android: 'tag' }}
            size={13}
            tintColor={theme.textSecondary}
          />
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.metaText}>
            Numéro géo : {verger.numeroGeo ?? 'À attribuer'}
          </ThemedText>
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right' }}
            size={17}
            tintColor={theme.textSecondary}
          />
        </View>
      </View>
    </Pressable>
  );
}

function EmptyResult({ query, status }: { query: string; status: VergerStatusTab }) {
  const theme = useTheme();
  const hasQuery = query.trim().length > 0;
  const title = hasQuery
    ? 'Aucune plantation trouvée'
    : status === 'pending'
      ? 'Aucune plantation à géolocaliser'
      : 'Aucune plantation géolocalisée';
  const description = hasQuery
    ? `Aucun résultat ne correspond à « ${query.trim()} » dans cet onglet.`
    : status === 'pending'
      ? 'Toutes les plantations de cette section sont géolocalisées.'
      : "Aucune plantation de cette section n'a encore été géolocalisée.";

  return (
    <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
      <View style={[styles.emptyIcon, { backgroundColor: `${theme.primary}1F` }]}>
        <SymbolView
          name={{ ios: 'binoculars.fill', android: 'search_off' }}
          size={28}
          tintColor={theme.primary}
        />
      </View>
      <ThemedText type="smallBold">{title}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
        {description}
      </ThemedText>
    </View>
  );
}

export default function PlantationVergerScreen() {
  const router = useRouter();
  const theme = useTheme();
  const isTablet = useIsTablet();
  const [query, setQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState(SECTIONS[0].id);
  const [activeStatus, setActiveStatus] = useState<VergerStatusTab>('pending');
  const [isSectionPickerOpen, setIsSectionPickerOpen] = useState(false);

  const activeSection = SECTIONS.find((section) => section.id === activeSectionId) ?? SECTIONS[0];
  const vergers = activeSection.vergers;
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = vergers.filter((verger) =>
    [verger.name, verger.village, verger.numeroGeo ?? '']
      .join(' ')
      .toLowerCase()
      .includes(normalizedQuery),
  );
  const locatedCount = vergers.filter((verger) => verger.numeroGeo !== null).length;
  const pendingCount = vergers.length - locatedCount;
  const visibleVergers = filtered.filter((verger) =>
    activeStatus === 'located' ? verger.numeroGeo !== null : verger.numeroGeo === null,
  );
  const sectionOptions: readonly PlantationSectionOption[] = SECTIONS.map((section) => ({
    id: section.id,
    shortName: section.shortName,
    itemCount: section.vergers.length,
  }));
  const activeSectionOption =
    sectionOptions.find((section) => section.id === activeSection.id) ?? sectionOptions[0];

  function handleSelectSection(sectionId: string) {
    setActiveSectionId(sectionId);
    setQuery('');
    setIsSectionPickerOpen(false);
  }

  return (
    <ThemedView style={styles.root}>
      <AppHeader />
      {/* One scroll for the whole page, with the tabs (child index 2) pinned
          once scrolled to: a fixed stack above the list is taller than a phone
          leaves room for, and squeezed its pieces into each other. */}
      <ScrollView
        style={styles.root}
        contentContainerStyle={[styles.content, { paddingBottom: BottomTabInset + Spacing.four }]}
        stickyHeaderIndices={[2]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <PlantationBanner
          eyebrow="ACTIVITÉS"
          title="Découverte du verger"
          hint={`${vergers.length} plantation${vergers.length > 1 ? 's' : ''} · ${activeSection.shortName}`}
          onBack={() => router.back()}
          scene="plantation"
        />

        <View style={[styles.body, isTablet && styles.bodyTablet]}>
          <Animated.View entering={riseIn(80)}>
            <VergerSummary located={locatedCount} total={vergers.length} />
          </Animated.View>
          <Animated.View entering={riseIn(140)}>
            <PlantationSectionControls
              section={activeSectionOption}
              query={query}
              onChangeQuery={setQuery}
              onOpenSections={() => setIsSectionPickerOpen(true)}
            />
          </Animated.View>
        </View>

        {/* Opaque so the list slides under it rather than showing through. */}
        <View style={[styles.tabsBar, { backgroundColor: theme.background }]}>
          <View style={[styles.body, isTablet && styles.bodyTablet]}>
            <VergerStatusTabs
              value={activeStatus}
              pendingCount={pendingCount}
              locatedCount={locatedCount}
              onChange={setActiveStatus}
            />
          </View>
        </View>

        <View style={[styles.body, isTablet && styles.bodyTablet]}>
          {visibleVergers.length > 0 ? (
            <View style={styles.list}>
              {visibleVergers.map((verger) => (
                <VergerRow
                  key={verger.name}
                  verger={verger}
                  onPress={() =>
                    router.push({
                      pathname: '/activities/plantation/verger/[plantation]',
                      params: { plantation: verger.name },
                    })
                  }
                />
              ))}
            </View>
          ) : (
            <Animated.View entering={riseIn(240)}>
              <EmptyResult query={query} status={activeStatus} />
            </Animated.View>
          )}
        </View>
      </ScrollView>

      {isSectionPickerOpen && (
        <PlantationSectionDrawer
          sections={sectionOptions}
          selectedId={activeSection.id}
          onSelect={handleSelectSection}
          onClose={() => setIsSectionPickerOpen(false)}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, gap: Spacing.four },
  tabsBar: { paddingTop: Spacing.two },
  body: {
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.four,
    paddingHorizontal: Spacing.four,
  },
  bodyTablet: { maxWidth: 880 },
  summary: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  summaryContent: { padding: Spacing.four, gap: Spacing.three },
  summaryTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCopy: { flex: 1 },
  summaryTitle: { fontSize: 17, lineHeight: 24 },
  summaryPercent: { fontSize: 30, lineHeight: 36, fontWeight: '800' },
  summaryStats: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  summaryStat: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  summaryDivider: { width: 1, height: 18 },
  statDot: { width: 8, height: 8, borderRadius: 4, marginRight: Spacing.half },
  list: { gap: 6 },
  row: {
    minHeight: 102,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    overflow: 'hidden',
    paddingVertical: 12,
    paddingHorizontal: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  rowPressed: { opacity: 0.72 },
  vergerIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: { flex: 1, gap: 6 },
  rowHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two },
  vergerName: { flex: 1, fontSize: 14, lineHeight: 19 },
  statusPill: {
    flexDirection: 'row',
    flexShrink: 0,
    alignItems: 'center',
    gap: Spacing.one,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  statusText: { flexShrink: 0, fontSize: 10, lineHeight: 14 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  metaText: { flex: 1, fontSize: 11, lineHeight: 16 },
  empty: {
    alignItems: 'center',
    borderRadius: 24,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    gap: Spacing.two,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  emptyText: { maxWidth: 320, textAlign: 'center' },
});
