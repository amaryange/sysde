import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ActionTile } from '@/components/action-tile';
import { PlantationSectionDrawer } from '@/components/plantation-section-controls';
import { SectionHeading } from '@/components/section-heading';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { Spacing } from '@/constants/theme';
import { findPostControlMonitor, POST_CONTROL_MONITORS, postControlProgress } from '@/data/post-control';
import { useTheme } from '@/hooks/use-theme';

function percentOf(done: number, total: number) {
  return total === 0 ? 0 : (done / total) * 100;
}

export default function PostControlScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [monitorId, setMonitorId] = useState<string>();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [, refresh] = useState(0);
  const monitor = findPostControlMonitor(monitorId);
  const progress = monitor ? postControlProgress(monitor) : undefined;

  useFocusEffect(useCallback(() => {
    refresh((value) => value + 1);
  }, []));

  return (
    <TrainingPage
      eyebrow="FORMATION À LA SAIGNÉE"
      title="Suivi post-perfectionnement"
      hint="Choisissez un moniteur pour commencer">
      <View style={styles.group}>
        <ThemedText type="smallBold" themeColor="primary" style={styles.fieldLabel}>MONITEUR</ThemedText>
        <Pressable
          onPress={() => setDrawerOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={monitor ? `Moniteur sélectionné : ${monitor.name}. Changer de moniteur` : 'Sélectionner un moniteur'}
          style={({ pressed }) => [styles.selector, { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.75 : 1 }]}>
          <View style={[styles.selectorIcon, { backgroundColor: `${theme.primary}1F` }]}>
            <SymbolView name={{ ios: 'person.crop.circle', android: 'account_circle' }} size={22} tintColor={theme.primary} />
          </View>
          <View style={styles.selectorCopy}>
            <ThemedText type="smallBold" style={styles.selectorName}>{monitor?.name ?? 'Sélectionner un moniteur'}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {monitor ? `${monitor.saigneurs.length} saigneurs à contrôler` : 'La section et le lot seront affichés ensuite'}
            </ThemedText>
          </View>
          <SymbolView name={{ ios: 'chevron.up.chevron.down', android: 'unfold_more' }} size={20} tintColor={theme.textSecondary} />
        </Pressable>
      </View>

      {monitor && progress ? (
        <>
          <SectionHeading title="Affectation" />
          <View style={[styles.assignment, { backgroundColor: theme.background, borderColor: theme.backgroundSelected }]}>
            <View style={styles.assignmentDetail}>
              <ThemedText type="smallBold" themeColor="textSecondary" style={styles.detailLabel}>SECTION</ThemedText>
              <ThemedText type="smallBold" style={styles.detailValue}>{monitor.section}</ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
            <View style={styles.assignmentDetail}>
              <ThemedText type="smallBold" themeColor="textSecondary" style={styles.detailLabel}>LOT</ThemedText>
              <ThemedText type="smallBold" style={styles.detailValue}>{monitor.lot}</ThemedText>
            </View>
          </View>

          <SectionHeading title="Actions" hint={`${progress.total} saigneurs`} />
          <View style={styles.actionsRow}>
            <ActionTile
              title="Saigneurs"
              meta={`${progress.present} / ${progress.total} présents`}
              progress={percentOf(progress.present, progress.total)}
              icon={{ ios: 'person.3.fill', android: 'groups' }}
              onPress={() => router.push({ pathname: '/activities/formation/post-control/saigneurs', params: { monitor: monitor.id } })}
            />
            {/* Only present saigneurs are controlled: locked until someone is
                marked present, and counted out of those present. */}
            <ActionTile
              title="Rapport"
              meta={progress.present > 0 ? `${progress.controlled} / ${progress.present} contrôlés` : 'Pointez d’abord les présents'}
              progress={progress.present > 0 ? percentOf(progress.controlled, progress.present) : undefined}
              icon={{ ios: 'doc.text.fill', android: 'description' }}
              disabled={progress.present === 0}
              onPress={() => router.push({ pathname: '/activities/formation/post-control/report', params: { monitor: monitor.id } })}
            />
          </View>
        </>
      ) : (
        <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
          <SymbolView name={{ ios: 'person.crop.circle.badge.questionmark', android: 'person_search' }} size={28} tintColor={theme.primary} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
            Sélectionnez un moniteur pour afficher son affectation et les actions du contrôle.
          </ThemedText>
        </View>
      )}

      {drawerOpen && (
        <PlantationSectionDrawer
          sections={POST_CONTROL_MONITORS.map((option) => ({ id: option.id, shortName: option.name, itemCount: option.saigneurs.length }))}
          selectedId={monitorId ?? ''}
          onSelect={(selectedId) => { setMonitorId(selectedId); setDrawerOpen(false); }}
          onClose={() => setDrawerOpen(false)}
          title="Choisir un moniteur"
          itemName="saigneur"
          optionIcon={{ ios: 'person.crop.circle', android: 'account_circle' }}
          closeAccessibilityLabel="Fermer le choix de moniteur"
        />
      )}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  fieldLabel: { letterSpacing: 1 },
  selector: { minHeight: 76, borderRadius: 20, padding: Spacing.three, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  selectorIcon: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  selectorCopy: { flex: 1, gap: Spacing.half },
  selectorName: { fontSize: 16, lineHeight: 22 },
  assignment: { flexDirection: 'row', borderWidth: 1, borderRadius: 20, padding: Spacing.three, gap: Spacing.three },
  assignmentDetail: { flex: 1, gap: Spacing.one },
  divider: { width: StyleSheet.hairlineWidth },
  detailLabel: { fontSize: 11, lineHeight: 16, letterSpacing: 0.7 },
  detailValue: { fontSize: 17, lineHeight: 24 },
  actionsRow: { flexDirection: 'row', gap: Spacing.three },
  empty: { minHeight: 150, borderRadius: 20, padding: Spacing.four, alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  emptyText: { textAlign: 'center' },
});
