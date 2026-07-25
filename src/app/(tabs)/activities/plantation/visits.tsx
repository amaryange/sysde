import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { DetailHeader } from '@/components/detail-header';
import { FilterBar } from '@/components/filter-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing, TabletBreakpoint } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const PLANTATIONS = [
  { name: 'PLANTATION BLONDE', percent: 100 },
  { name: 'PLANTATION DYLAN DAB', percent: 0, dateFin: '15 septembre 2025' },
  { name: 'PLANTATION ESMEL AKPA', percent: 0, dateFin: '30 août 2023' },
  { name: 'PLANTATION_BONPRIX', percent: 0, dateFin: '10 octobre 2025' },
] as const;

function PlantationTile({ name, percent, dateFin }: { name: string; percent: number; dateFin?: string }) {
  const theme = useTheme();
  const isDone = percent >= 100;
  const color = isDone ? theme.primary : theme.statusPending;

  return (
    <View style={[styles.tile, { backgroundColor: `${color}1F`, borderColor: color }]}>
      <View style={styles.tileTopRow}>
        <ThemedText type="title" style={[styles.tileStat, { color }]}>
          {percent}%
        </ThemedText>
        <View style={[styles.tileBadge, { backgroundColor: color }]}>
          <SymbolView
            name={
              isDone
                ? { ios: 'checkmark', android: 'check', web: 'check' }
                : { ios: 'xmark', android: 'close', web: 'close' }
            }
            size={13}
            tintColor="#ffffff"
          />
        </View>
      </View>

      <ThemedText type="smallBold" style={styles.tileTitle} numberOfLines={2}>
        {name}
      </ThemedText>

      {dateFin && (
        <ThemedText type="small" themeColor="textSecondary" style={styles.tileDate} numberOfLines={1}>
          Échéance : {dateFin}
        </ThemedText>
      )}

      <View style={[styles.tileStatusPill, { backgroundColor: `${color}29` }]}>
        <ThemedText type="small" style={[styles.tileStatusText, { color }]} numberOfLines={1}>
          {isDone ? 'Visite terminée' : 'Visite à faire'}
        </ThemedText>
      </View>
    </View>
  );
}

export default function PlantationVisitsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= TabletBreakpoint;

  const [query, setQuery] = useState('');
  const filtered = PLANTATIONS.filter((plantation) =>
    plantation.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <ThemedView style={styles.root}>
      <DetailHeader
        title="Visite de plantation"
        icon={{ ios: 'leaf.fill', android: 'eco', web: 'eco' }}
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
          searchPlaceholder="Rechercher une plantation"
          sectionLabel="Section"
          sectionValue="SECTION-MODELIS-01"
        />

        <View style={styles.grid}>
          {filtered.map((plantation) => (
            <PlantationTile
              key={plantation.name}
              name={plantation.name}
              percent={plantation.percent}
              dateFin={'dateFin' in plantation ? plantation.dateFin : undefined}
            />
          ))}
        </View>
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
    gap: Spacing.four,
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
  tile: {
    width: '48%',
    borderRadius: Spacing.four,
    borderWidth: 1.5,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  tileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileStat: {
    fontSize: 26,
    lineHeight: 30,
  },
  tileBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: {
    marginTop: Spacing.one,
  },
  tileDate: {
    fontSize: 11,
  },
  tileStatusPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    marginTop: Spacing.one,
  },
  tileStatusText: {
    fontWeight: '700',
    fontSize: 11,
  },
});
