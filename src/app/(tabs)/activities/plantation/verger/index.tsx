import { useRouter } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { DetailHeader } from '@/components/detail-header';
import { FilterBar } from '@/components/filter-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing, TabletBreakpoint } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const VERGERS = [
  { name: 'PLANTATION RAVIN', village: 'VILLAGE_MODELIS_GIS', numeroGeo: null },
  { name: 'PLANTATION BLONDE', village: 'VILLAGE_MODELIS_GIS', numeroGeo: 'GEO-0231' },
  { name: 'PLANTATION DYLAN DAB', village: 'VILLAGE_KOUASSIKRO', numeroGeo: null },
  { name: 'PLANTATION ESMEL AKPA', village: 'VILLAGE_KOUASSIKRO', numeroGeo: 'GEO-0198' },
] as const satisfies readonly { name: string; village: string; numeroGeo: string | null }[];

const META_ICONS = {
  numeroGeo: { ios: 'number', android: 'tag', web: 'tag' },
  village: { ios: 'building.2.fill', android: 'location_city', web: 'location_city' },
} as const satisfies Record<string, SymbolViewProps['name']>;

function MetaRow({ icon, label }: { icon: SymbolViewProps['name']; label: string }) {
  const theme = useTheme();

  return (
    <View style={styles.metaRow}>
      <SymbolView name={icon} size={14} tintColor={theme.textSecondary} />
      <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.metaText}>
        {label}
      </ThemedText>
    </View>
  );
}

function VergerCard({
  name,
  village,
  numeroGeo,
  onPress,
}: {
  name: string;
  village: string;
  numeroGeo: string | null;
  onPress: () => void;
}) {
  const theme = useTheme();
  const isLocated = numeroGeo !== null;
  const statusColor = isLocated ? theme.primary : theme.statusPending;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Géolocaliser ${name}`}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.cardPressed,
      ]}>
      <View style={styles.cardTopRow}>
        <View style={[styles.iconCircle, { backgroundColor: `${theme.primary}1F` }]}>
          <SymbolView
            name={{ ios: 'mountain.2.fill', android: 'landscape', web: 'landscape' }}
            size={20}
            tintColor={theme.primary}
          />
        </View>

        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}29` }]}>
          <SymbolView
            name={
              isLocated
                ? { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }
                : { ios: 'location.slash.fill', android: 'wrong_location', web: 'wrong_location' }
            }
            size={13}
            tintColor={statusColor}
          />
          <ThemedText type="small" style={[styles.statusText, { color: statusColor }]} numberOfLines={1}>
            {isLocated ? 'Géolocalisé' : 'Non géolocalisé'}
          </ThemedText>
        </View>
      </View>

      <ThemedText type="smallBold" numberOfLines={2} style={styles.cardTitle}>
        {name}
      </ThemedText>

      <MetaRow icon={META_ICONS.numeroGeo} label={`Numéro géo : ${numeroGeo ?? '—'}`} />
      <MetaRow icon={META_ICONS.village} label={`Village : ${village}`} />
    </Pressable>
  );
}

export default function PlantationVergerScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= TabletBreakpoint;

  const [query, setQuery] = useState('');
  const filtered = VERGERS.filter((verger) => verger.name.toLowerCase().includes(query.trim().toLowerCase()));
  const locatedCount = VERGERS.filter((verger) => verger.numeroGeo !== null).length;

  return (
    <ThemedView style={styles.root}>
      <DetailHeader
        title="Découverte du verger"
        icon={{ ios: 'mountain.2.fill', android: 'landscape', web: 'landscape' }}
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          isTablet && styles.contentTablet,
          { paddingBottom: BottomTabInset + Spacing.four },
        ]}>
        <FilterBar
          searchValue={query}
          onChangeSearch={setQuery}
          searchPlaceholder="Rechercher un verger"
          sectionLabel="Section"
          sectionValue="SECTION-MODELIS-01"
        />

        <ThemedText type="small" themeColor="textSecondary">
          {VERGERS.length} vergers · {locatedCount} géolocalisés
        </ThemedText>

        {filtered.length > 0 ? (
          <View style={styles.grid}>
            {filtered.map((verger) => (
              <VergerCard
                key={verger.name}
                name={verger.name}
                village={verger.village}
                numeroGeo={verger.numeroGeo}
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
          <View style={styles.empty}>
            <SymbolView
              name={{ ios: 'binoculars.fill', android: 'search_off', web: 'search_off' }}
              size={32}
              tintColor={theme.textSecondary}
            />
            <ThemedText themeColor="textSecondary">Aucun verger ne correspond à votre recherche.</ThemedText>
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    gap: Spacing.three,
  },
  contentTablet: {
    maxWidth: 1000,
    width: '100%',
    alignSelf: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  card: {
    width: '48%',
    borderRadius: Spacing.four,
    padding: Spacing.three,
    gap: Spacing.one,
    ...Platform.select({
      web: { boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)' },
      default: {
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: 1,
      },
    }),
  },
  cardPressed: {
    opacity: 0.7,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.half,
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    maxWidth: '62%',
  },
  statusText: {
    fontWeight: '700',
    fontSize: 11,
  },
  cardTitle: {
    marginTop: Spacing.two,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  metaText: {
    flex: 1,
  },
  empty: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.six,
  },
});
