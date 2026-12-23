import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { toast } from 'sonner-native';

import { ActionTile } from '@/components/action-tile';
import { PrimaryButton } from '@/components/primary-button';
import { SectionHeading } from '@/components/section-heading';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { Spacing } from '@/constants/theme';
import { findConformitySession, grantConformityAccess, hasConformityAccess } from '@/data/conformity';
import { useTheme } from '@/hooks/use-theme';
import { formatFullDate, parseCalendarDate } from '@/lib/date';
import { checkOnSite } from '@/lib/on-site-check';

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.detailLabel}>{label}</ThemedText>
      <ThemedText type="smallBold" style={styles.detailValue}>{value}</ThemedText>
    </View>
  );
}

export default function ConformitySessionScreen() {
  const theme = useTheme();
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const data = useMemo(() => findConformitySession(sessionParam), [sessionParam]);
  const sessionId = data?.session.id ?? '';
  const [allowed, setAllowed] = useState(() => hasConformityAccess(sessionId));
  const [checking, setChecking] = useState(false);

  useFocusEffect(useCallback(() => {
    setAllowed(hasConformityAccess(sessionId));
  }, [sessionId]));

  async function verifyLocation() {
    if (!data || checking) return;
    setChecking(true);
    const result = await checkOnSite(data.plantation);
    setChecking(false);
    if (!result.ok) {
      toast.error(result.title, { description: result.description });
      return;
    }
    grantConformityAccess(data.session.id);
    setAllowed(true);
  }

  function openReport() {
    if (!data) return;
    if (!hasConformityAccess(data.session.id)) { setAllowed(false); return; }
    toast.info('Rapport de conformité', { description: 'Le formulaire du rapport sera ajouté à la prochaine étape.' });
  }

  return (
    <TrainingPage
      eyebrow="VISITE DE CONFORMITÉ"
      title={data?.plantation.name ?? 'Session introuvable'}
      hint={data ? `${data.village.name} · ${data.session.name}` : undefined}>
      {data ? (
        <>
          <SectionHeading title="La visite en bref" />
          <View style={[styles.summary, { backgroundColor: theme.background, borderColor: theme.backgroundSelected }]}>
            <View style={styles.summaryRow}>
              <View style={[styles.summaryIcon, { backgroundColor: `${theme.primary}17` }]}>
                <SymbolView name={{ ios: 'person.fill', android: 'person' }} size={23} tintColor={theme.primary} />
              </View>
              <View style={styles.summaryCopy}>
                <ThemedText type="smallBold" themeColor="primary" style={styles.detailLabel}>PLANTEUR</ThemedText>
                <ThemedText style={styles.summaryTitle}>{data.plantation.planteur}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Date de fin : {formatFullDate(parseCalendarDate(data.session.dueDate))}
                </ThemedText>
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
            <View style={styles.detailsRow}>
              <Detail label="SECTION" value={data.section.name} />
              <View style={[styles.detailDivider, { backgroundColor: theme.backgroundSelected }]} />
              <Detail label="LOT" value={data.section.lotName} />
            </View>
          </View>

          <SectionHeading title="Action" />
          {allowed ? (
            <View style={styles.actionsRow}>
              <ActionTile
                title="Conformité"
                meta={data.session.reported ? 'Rapport établi · à consulter' : 'Rapport à établir'}
                icon={{ ios: 'list.clipboard.fill', android: 'assignment' }}
                onPress={openReport}
              />
            </View>
          ) : (
            // The grant from the list has expired: re-check here rather than
            // sending the agent back to the list.
            <View style={[styles.access, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">Position à vérifier</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Vérifiez à nouveau que vous êtes sur la plantation pour établir ou consulter le rapport.
              </ThemedText>
              <PrimaryButton label={checking ? 'Vérification en cours…' : 'Vérifier ma position'} onPress={verifyLocation} isLoading={checking} />
            </View>
          )}
        </>
      ) : (
        <ThemedText themeColor="textSecondary">Cette session n’est pas disponible.</ThemedText>
      )}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  summary: { borderRadius: 20, borderWidth: 1, padding: Spacing.three, gap: Spacing.three },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  summaryIcon: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: Spacing.half },
  summaryTitle: { fontSize: 19, lineHeight: 26, fontWeight: '700' },
  divider: { height: StyleSheet.hairlineWidth },
  detailsRow: { flexDirection: 'row', alignItems: 'stretch', gap: Spacing.three },
  detail: { flex: 1, gap: Spacing.one },
  detailDivider: { width: StyleSheet.hairlineWidth },
  detailLabel: { fontSize: 11, lineHeight: 16, letterSpacing: 0.7 },
  detailValue: { fontSize: 15, lineHeight: 21 },
  actionsRow: { flexDirection: 'row', gap: Spacing.three },
  access: { borderRadius: 18, padding: Spacing.three, gap: Spacing.two },
});
