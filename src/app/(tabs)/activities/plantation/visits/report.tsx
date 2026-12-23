import { useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { KeyboardAwareScrollView, type KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';

import { AppHeader } from '@/components/app-header';
import { PlantationBanner } from '@/components/plantation-banner';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BlockTabs } from '@/components/visit-report/block-tabs';
import { ClosingBlock } from '@/components/visit-report/closing-block';
import { ConstatsBlock } from '@/components/visit-report/constats-block';
import { MissingNotice } from '@/components/visit-report/form-kit';
import { HeaderBlock } from '@/components/visit-report/header-block';
import { PhysicalBlock } from '@/components/visit-report/physical-block';
import { ProgrammeBlock } from '@/components/visit-report/programme-block';
import { RecommendationsBlock } from '@/components/visit-report/recommendations-block';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { findPlantationVisit } from '@/data/plantation-visits';
import {
  badCriteria,
  blockIssues,
  createEmptyParcel,
  createEmptyVisit,
  getVisitReport,
  isReportEditable,
  numberParcels,
  numberVisits,
  REPORT_BLOCKS,
  saveVisitReport,
  submitVisitReport,
  type RecommendationFields,
  type Signature,
  type VisitReport,
} from '@/data/visit-report';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { formatClockTime, formatShortDate } from '@/lib/date';
import { printVisitReport, shareVisitReportPdf } from '@/lib/visit-report-pdf';

const EMPTY_RECOMMENDATION: RecommendationFields = { causes: '', actionPlan: '', responsible: '' };

function StatusNotice({ report }: { report: VisitReport }) {
  const theme = useTheme();
  if (report.status === 'draft' || report.submittedAt === null) return null;

  const submitted = new Date(report.submittedAt);
  const visaed = report.status === 'visaed';
  const color = visaed ? theme.primary : theme.statusLate;

  return (
    <View style={[styles.status, { backgroundColor: `${color}1F` }]} accessibilityRole="summary">
      <SymbolView
        name={visaed ? { ios: 'checkmark.seal.fill', android: 'verified' } : { ios: 'clock.fill', android: 'schedule' }}
        size={22}
        tintColor={color}
      />
      <View style={styles.statusCopy}>
        <ThemedText type="smallBold">
          {visaed ? `Rapport visé par ${report.closing.visa.name}` : 'Rapport envoyé · en attente du visa'}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Envoyé le {formatShortDate(submitted)} à {formatClockTime(submitted)}. Le rapport n’est plus modifiable
          {visaed ? '.' : ' ; le contrôleur peut le viser dans le bloc Clôture.'}
        </ThemedText>
      </View>
    </View>
  );
}

/** Once sent, the report can leave the device as the paper form's A4 PDF. */
function ExportActions({ report }: { report: VisitReport }) {
  const theme = useTheme();
  const [busy, setBusy] = useState<'share' | 'print' | null>(null);
  if (report.status === 'draft') return null;

  async function run(action: 'share' | 'print') {
    setBusy(action);
    try {
      await (action === 'share' ? shareVisitReportPdf(report) : printVisitReport(report));
    } catch {
      toast.error('Export impossible', { description: 'Le PDF du rapport n’a pas pu être créé. Réessayez.' });
    } finally {
      setBusy(null);
    }
  }

  return (
    <View style={styles.exportRow}>
      <View style={styles.exportPrimary}>
        <PrimaryButton label="Partager le PDF" onPress={() => run('share')} isLoading={busy === 'share'} disabled={busy !== null} />
      </View>
      <Pressable
        onPress={() => run('print')}
        disabled={busy !== null}
        accessibilityRole="button"
        accessibilityLabel="Imprimer le rapport"
        accessibilityState={{ disabled: busy !== null, busy: busy === 'print' }}
        style={({ pressed }) => [
          styles.secondary,
          { borderColor: theme.backgroundSelected, opacity: busy !== null && busy !== 'print' ? 0.5 : 1 },
          pressed && styles.pressed,
        ]}>
        <SymbolView name={{ ios: 'printer', android: 'print' }} size={18} tintColor={theme.text} />
        <ThemedText type="smallBold">Imprimer</ThemedText>
      </Pressable>
    </View>
  );
}

export default function VisitReportScreen() {
  const router = useRouter();
  const theme = useTheme();
  const isTablet = useIsTablet();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ plantation?: string; section?: string }>();
  const { plantation, section } = findPlantationVisit(params.section, params.plantation);

  const [report, setReport] = useState(() =>
    plantation && section ? getVisitReport(plantation.id, section.id, user) : null,
  );
  const [blockIndex, setBlockIndex] = useState(0);
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);
  const scrollY = useRef(0);
  const tabsY = useRef(0);

  const plantationName = (plantation?.name ?? 'Plantation').replaceAll('_', ' ');

  if (!report) {
    return (
      <ThemedView style={styles.root}>
        <AppHeader />
        <PlantationBanner eyebrow="RAPPORT DE VISITE" title="Plantation introuvable" onBack={() => router.back()} scene="releve" />
        <View style={styles.body}>
          <ThemedText themeColor="textSecondary">Cette plantation n’existe pas ou n’est plus disponible.</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const readOnly = !isReportEditable(report);
  const visaEditable = report.status !== 'visaed';
  const block = REPORT_BLOCKS[blockIndex];
  const issues = blockIssues(report, block.id);
  const tabs = REPORT_BLOCKS.map((item) => ({ ...item, complete: blockIssues(report, item.id).length === 0 }));
  const isLast = blockIndex === REPORT_BLOCKS.length - 1;

  /**
   * Every change goes through here and is applied to the latest state, so a
   * late callback (the GPS fix, a closed modal) never overwrites newer input.
   * Saving inside the updater is idempotent, so a double call is harmless.
   */
  function update(recipe: (current: VisitReport) => VisitReport) {
    setReport((current) => {
      if (!current) return current;
      const next = recipe(current);
      saveVisitReport(next);
      return next;
    });
  }

  function goToBlock(index: number) {
    setBlockIndex(index);
    // Starts the new block at its top, just under the pinned tabs.
    if (scrollY.current > tabsY.current) scrollRef.current?.scrollTo({ y: tabsY.current, animated: false });
  }

  function signVisa(signature: Signature | null) {
    update((current) => ({
      ...current,
      status: signature && current.status === 'submitted' ? 'visaed' : current.status,
      closing: { ...current.closing, visa: { ...current.closing.visa, signature } },
    }));
    if (signature && report?.status === 'submitted') {
      toast.success('Rapport visé', { description: 'Le visa du contrôleur est enregistré.' });
    }
  }

  function submit() {
    const incomplete = REPORT_BLOCKS.findIndex((item) => blockIssues(report!, item.id).length > 0);
    if (incomplete !== -1) {
      const target = REPORT_BLOCKS[incomplete];
      goToBlock(incomplete);
      toast.error('Rapport incomplet', {
        description: `${target.label} : ${blockIssues(report!, target.id).join(', ')}.`,
      });
      return;
    }
    Alert.alert(
      'Envoyer le rapport ?',
      'Une fois envoyé, le rapport ne pourra plus être modifié. Le visa du contrôleur pourra encore être apposé.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Envoyer',
          onPress: () => {
            update((current) => submitVisitReport(current));
            scrollRef.current?.scrollTo({ y: 0, animated: true });
            toast.success('Rapport envoyé', { description: `${plantationName} · N° ${report!.header.reportNumber}` });
          },
        },
      ],
    );
  }

  function renderBlock() {
    const current = report!;
    switch (block.id) {
      case 'header':
        return (
          <HeaderBlock
            header={current.header}
            readOnly={readOnly}
            onChange={(patch) => update((r) => ({ ...r, header: { ...r.header, ...patch } }))}
          />
        );
      case 'physical':
        return (
          <PhysicalBlock
            parcels={current.parcels}
            readOnly={readOnly}
            onChangeParcel={(parcelId, patch) =>
              update((r) => ({
                ...r,
                parcels: r.parcels.map((parcel) => (parcel.id === parcelId ? { ...parcel, ...patch } : parcel)),
              }))
            }
            onAddParcel={() => update((r) => ({ ...r, parcels: numberParcels([...r.parcels, createEmptyParcel()]) }))}
            onRemoveParcel={(parcelId) =>
              update((r) => ({ ...r, parcels: numberParcels(r.parcels.filter((parcel) => parcel.id !== parcelId)) }))
            }
          />
        );
      case 'programme':
        return (
          <ProgrammeBlock
            programme={current.programme}
            readOnly={readOnly}
            onChange={(patch) => update((r) => ({ ...r, programme: { ...r.programme, ...patch } }))}
            onAddVisit={() =>
              update((r) => ({
                ...r,
                programme: { ...r.programme, visits: numberVisits([...r.programme.visits, createEmptyVisit()]) },
              }))
            }
            onRemoveVisit={(visitId) =>
              update((r) => ({
                ...r,
                programme: {
                  ...r.programme,
                  visits: numberVisits(r.programme.visits.filter((visit) => visit.id !== visitId)),
                },
              }))
            }
          />
        );
      case 'constats':
        return (
          <ConstatsBlock
            constats={current.constats}
            readOnly={readOnly}
            onRate={(criterionIds, rating) =>
              update((r) => {
                const ratings = { ...r.constats.ratings };
                for (const id of criterionIds) ratings[id] = rating;
                return { ...r, constats: { ...r.constats, ratings } };
              })
            }
            onChange={(patch) => update((r) => ({ ...r, constats: { ...r.constats, ...patch } }))}
          />
        );
      case 'recommendations':
        return (
          <RecommendationsBlock
            badCriteria={badCriteria(current)}
            fromConstats={current.recommendations.fromConstats}
            free={current.recommendations.free}
            readOnly={readOnly}
            onChangeFromConstat={(criterionId, patch) =>
              update((r) => ({
                ...r,
                recommendations: {
                  ...r.recommendations,
                  fromConstats: {
                    ...r.recommendations.fromConstats,
                    [criterionId]: { ...(r.recommendations.fromConstats[criterionId] ?? EMPTY_RECOMMENDATION), ...patch },
                  },
                },
              }))
            }
            onChangeFree={(id, patch) =>
              update((r) => ({
                ...r,
                recommendations: {
                  ...r.recommendations,
                  free: r.recommendations.free.map((item) => (item.id === id ? { ...item, ...patch } : item)),
                },
              }))
            }
            onAddFree={() =>
              update((r) => ({
                ...r,
                recommendations: {
                  ...r.recommendations,
                  free: [...r.recommendations.free, { id: `libre-${Date.now()}`, constat: '', ...EMPTY_RECOMMENDATION }],
                },
              }))
            }
            onRemoveFree={(id) =>
              update((r) => ({
                ...r,
                recommendations: { ...r.recommendations, free: r.recommendations.free.filter((item) => item.id !== id) },
              }))
            }
          />
        );
      case 'closing':
        return (
          <ClosingBlock
            closing={current.closing}
            readOnly={readOnly}
            visaEditable={visaEditable}
            onSignVisa={signVisa}
            onChange={(patch) => update((r) => ({ ...r, closing: { ...r.closing, ...patch } }))}
          />
        );
    }
  }

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      <KeyboardAwareScrollView
        ref={scrollRef}
        style={styles.root}
        contentContainerStyle={{ paddingBottom: BottomTabInset + Spacing.five }}
        stickyHeaderIndices={[1]}
        bottomOffset={Spacing.five}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={64}
        onScroll={(event) => {
          scrollY.current = event.nativeEvent.contentOffset.y;
        }}>
        <PlantationBanner
          eyebrow="RAPPORT DE VISITE"
          title={plantationName}
          hint={`N° ${report.header.reportNumber} · ${section?.shortName ?? ''}`}
          onBack={() => router.back()}
          scene="releve"
        />

        <View
          onLayout={(event) => {
            tabsY.current = event.nativeEvent.layout.y;
          }}>
          <BlockTabs blocks={tabs} current={blockIndex} onSelect={goToBlock} />
        </View>

        <View style={[styles.body, isTablet && styles.bodyTablet]}>
          <StatusNotice report={report} />
          <ExportActions report={report} />

          <View style={styles.blockHeading}>
            <ThemedText type="smallBold" themeColor="primary" style={styles.eyebrow}>
              BLOC {blockIndex + 1} SUR {REPORT_BLOCKS.length}
            </ThemedText>
            <ThemedText style={[styles.blockTitle, isTablet && styles.blockTitleTablet]} accessibilityRole="header">
              {block.label}
            </ThemedText>
          </View>

          {!readOnly && <MissingNotice issues={issues} />}

          {/* Keyed so each block mounts fresh, with its own entrance state. */}
          <View key={block.id}>{renderBlock()}</View>

          <View style={styles.nav}>
            {blockIndex > 0 && (
              <Pressable
                onPress={() => goToBlock(blockIndex - 1)}
                accessibilityRole="button"
                accessibilityLabel={`Bloc précédent : ${REPORT_BLOCKS[blockIndex - 1].label}`}
                style={({ pressed }) => [
                  styles.secondary,
                  isTablet && styles.secondaryTablet,
                  { borderColor: theme.backgroundSelected },
                  pressed && styles.pressed,
                ]}>
                <SymbolView name={{ ios: 'chevron.left', android: 'chevron_left' }} size={18} tintColor={theme.text} />
                <ThemedText type="smallBold">Précédent</ThemedText>
              </Pressable>
            )}
            <View style={styles.primary}>
              {isLast ? (
                readOnly ? null : <PrimaryButton label="Envoyer le rapport" onPress={submit} />
              ) : (
                <PrimaryButton
                  label="Suivant"
                  accessibilityLabel={`Bloc suivant : ${REPORT_BLOCKS[blockIndex + 1].label}`}
                  onPress={() => goToBlock(blockIndex + 1)}
                />
              )}
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: {
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
  },
  bodyTablet: { maxWidth: 960, gap: Spacing.four },
  status: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.three, borderRadius: 20, padding: Spacing.three },
  statusCopy: { flex: 1, gap: Spacing.half },
  blockHeading: { gap: Spacing.half },
  eyebrow: { fontSize: 11, lineHeight: 16, letterSpacing: 1.2 },
  blockTitle: { fontSize: 22, lineHeight: 30, fontWeight: '800' },
  blockTitleTablet: { fontSize: 28, lineHeight: 36 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingTop: Spacing.two },
  primary: { flex: 1 },
  secondary: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
  },
  secondaryTablet: { height: 68, borderRadius: 18, paddingHorizontal: Spacing.four },
  pressed: { opacity: 0.72 },
  exportRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  exportPrimary: { flex: 1 },
});
