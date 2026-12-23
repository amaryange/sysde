import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { PlantationBanner } from '@/components/plantation-banner';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { findPlantationVisit } from '@/data/plantation-visits';
import { blockIssues, peekVisitReport, REPORT_BLOCKS, type VisitReport } from '@/data/visit-report';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { riseIn } from '@/lib/motion';

type IconName = SymbolViewProps['name'];

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value?: string;
}) {
  const theme = useTheme();

  return (
    <View style={styles.infoRow}>
      <View style={[styles.infoIcon, { backgroundColor: `${theme.primary}1F` }]}>
        <SymbolView name={icon} size={19} tintColor={theme.primary} />
      </View>
      <View style={styles.infoCopy}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.infoLabel}>
          {label}
        </ThemedText>
        <ThemedText type="smallBold" numberOfLines={2}>
          {value ?? 'Non renseigné'}
        </ThemedText>
      </View>
    </View>
  );
}

function ActionCard({
  icon,
  title,
  description,
  primary = false,
  disabled = false,
  onPress,
}: {
  icon: IconName;
  title: string;
  description: string;
  primary?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const theme = useTheme();
  const usePrimaryTone = primary && !disabled;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={description}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.actionCard,
        {
          backgroundColor: usePrimaryTone ? theme.primary : theme.backgroundElement,
          borderColor: usePrimaryTone ? theme.primary : theme.backgroundSelected,
        },
        disabled && styles.actionDisabled,
        pressed && !disabled && styles.actionPressed,
      ]}>
      <View
        style={[
          styles.actionIcon,
          {
            backgroundColor: usePrimaryTone
              ? '#FFFFFF24'
              : disabled
                ? theme.backgroundSelected
                : `${theme.primary}1F`,
          },
        ]}>
        <SymbolView
          name={icon}
          size={28}
          tintColor={usePrimaryTone ? theme.onPrimary : disabled ? theme.textSecondary : theme.primary}
        />
      </View>

      <View style={styles.actionCopy}>
        <ThemedText
          style={[styles.actionTitle, { color: usePrimaryTone ? theme.onPrimary : theme.text }]}>
          {title}
        </ThemedText>
        <ThemedText
          type="small"
          style={[
            styles.actionDescription,
            { color: usePrimaryTone ? theme.onPrimary : theme.textSecondary },
          ]}>
          {description}
        </ThemedText>
      </View>

      <View
        style={[
          styles.actionArrow,
          { backgroundColor: usePrimaryTone ? '#FFFFFF24' : theme.backgroundSelected },
        ]}>
        <SymbolView
          name={
            disabled
              ? { ios: 'lock.fill', android: 'lock' }
              : { ios: 'arrow.right', android: 'arrow_forward' }
          }
          size={17}
          tintColor={usePrimaryTone ? theme.onPrimary : disabled ? theme.textSecondary : theme.primary}
        />
      </View>
    </Pressable>
  );
}

export default function PlantationVisitDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const isTablet = useIsTablet();
  const params = useLocalSearchParams<{ plantation?: string; section?: string }>();
  const { section, plantation } = findPlantationVisit(params.section, params.plantation);

  const displayName = (plantation?.name ?? 'Plantation').replaceAll('_', ' ');
  const percent = plantation?.percent ?? 0;
  const isDone = percent >= 100;

  // Re-read on focus: the report screen saves as the agent types.
  const [report, setReport] = useState<VisitReport | undefined>();
  useFocusEffect(
    useCallback(() => {
      setReport(plantation ? peekVisitReport(plantation.id) : undefined);
    }, [plantation]),
  );

  const reportDescription = (() => {
    if (!report) return isDone ? 'Consulter le rapport envoyé' : 'Remplir les 6 blocs du rapport';
    if (report.status === 'visaed') return 'Consulter le rapport visé';
    if (report.status === 'submitted') return 'Consulter le rapport · visa en attente';
    const done = REPORT_BLOCKS.filter((block) => blockIssues(report, block.id).length === 0).length;
    return `Reprendre la saisie · ${done}/${REPORT_BLOCKS.length} blocs complets`;
  })();

  function openReport() {
    if (!plantation) return;

    router.push({
      pathname: '/activities/plantation/visits/report',
      params: {
        plantation: plantation.id,
        section: section?.id ?? '',
      },
    });
  }

  function openWrittenControl() {
    if (!plantation) return;

    router.push({
      pathname: '/activities/plantation/visits/control',
      params: {
        plantation: plantation.id,
        section: section?.id ?? '',
      },
    });
  }

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: BottomTabInset + Spacing.four }]}
        showsVerticalScrollIndicator={false}>
        <PlantationBanner
          eyebrow="VISITE DE PLANTATION"
          title={displayName}
          hint={section ? `Section ${section.shortName}` : 'Informations de la plantation'}
          onBack={() => router.back()}
          scene="releve"
        />

        <View style={[styles.body, isTablet && styles.bodyTablet]}>
          <Animated.View entering={riseIn(80)}>
            <View style={styles.sectionHeading}>
              <View>
                <ThemedText type="smallBold" themeColor="primary" style={styles.eyebrow}>
                  FICHE PLANTATION
                </ThemedText>
                <ThemedText style={styles.sectionTitle}>Informations principales</ThemedText>
              </View>
            </View>

            <View style={[styles.infoCard, { backgroundColor: theme.backgroundElement }]}>
              <InfoRow
                icon={{ ios: 'map.fill', android: 'map' }}
                label="Section"
                value={section?.name}
              />
              <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
              <InfoRow
                icon={{ ios: 'calendar', android: 'calendar_today' }}
                label="Année de création"
                value={plantation?.creationYear}
              />
              <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
              <InfoRow
                icon={{ ios: 'leaf.fill', android: 'eco' }}
                label="Type de plantation"
                value={plantation?.plantationType}
              />
              <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
              <InfoRow
                icon={{ ios: 'number', android: 'tag' }}
                label="Numéro géographique"
                value={plantation?.geoNumber}
              />
            </View>
          </Animated.View>

          <Animated.View entering={riseIn(140)}>
            <View style={styles.sectionHeading}>
              <View>
                <ThemedText type="smallBold" themeColor="primary" style={styles.eyebrow}>
                  ACTIONS
                </ThemedText>
                <ThemedText style={styles.sectionTitle}>Que souhaitez-vous faire ?</ThemedText>
              </View>
            </View>

            <View style={[styles.actions, isTablet && styles.actionsTablet]}>
              <ActionCard
                icon={{ ios: 'checklist', android: 'fact_check' }}
                title="Contrôle écrit"
                description="Sélectionner un participant à contrôler"
                primary
                onPress={openWrittenControl}
              />
              <ActionCard
                icon={{ ios: 'doc.text.fill', android: 'description' }}
                title="Rapport de visite"
                description={reportDescription}
                onPress={openReport}
              />
            </View>
          </Animated.View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: Spacing.four,
  },
  body: {
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.four,
    paddingHorizontal: Spacing.four,
  },
  bodyTablet: {
    maxWidth: 880,
  },
  sectionHeading: {
    marginBottom: Spacing.three,
  },
  eyebrow: {
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.2,
  },
  sectionTitle: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '800',
  },
  infoCard: {
    borderRadius: 24,
    paddingHorizontal: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  infoRow: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: 10,
  },
  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCopy: {
    flex: 1,
    minWidth: 0,
  },
  infoLabel: {
    fontSize: 12,
    lineHeight: 17,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 58,
  },
  actions: {
    gap: Spacing.three,
  },
  actionsTablet: {
    flexDirection: 'row',
  },
  actionCard: {
    minHeight: 132,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1,
    borderRadius: 24,
    padding: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  actionPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.99 }],
  },
  actionDisabled: {
    opacity: 0.58,
  },
  actionIcon: {
    width: 54,
    height: 54,
    flexShrink: 0,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCopy: {
    flex: 1,
    minWidth: 0,
    gap: Spacing.half,
  },
  actionTitle: {
    fontSize: 19,
    lineHeight: 25,
    fontWeight: '800',
  },
  actionDescription: {
    fontSize: 12,
    lineHeight: 17,
    opacity: 0.85,
  },
  actionArrow: {
    width: 34,
    height: 34,
    flexShrink: 0,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
