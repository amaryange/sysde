import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ActionTile } from '@/components/action-tile';
import { InSituAccessRequired } from '@/components/in-situ-access-required';
import { SectionHeading } from '@/components/section-heading';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { IN_SITU_BANNER_IMAGE } from '@/constants/illustrations';
import { Spacing } from '@/constants/theme';
import { findInSituSession, hasInSituAccess, hasInSituStarted, inSituProgress, refreshInSituAccess } from '@/data/in-situ';
import { useTheme } from '@/hooks/use-theme';
import { formatLongDate, formatShortDate, parseCalendarDate } from '@/lib/date';

function percentOf(done: number, total: number) {
  return total === 0 ? 0 : (done / total) * 100;
}

export default function InSituSessionScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const data = useMemo(() => findInSituSession(sessionParam), [sessionParam]);
  const sessionId = data?.session.id ?? '';
  // Granted by the GPS check made when the session was chosen.
  const [allowed, setAllowed] = useState(() => hasInSituAccess(sessionId));
  const [progress, setProgress] = useState(() => data ? inSituProgress(data.session) : undefined);
  const date = parseCalendarDate(data?.session.date ?? '');
  const started = data ? hasInSituStarted(data.session) : false;

  useFocusEffect(useCallback(() => {
    setAllowed(hasInSituAccess(sessionId));
    if (data) setProgress(inSituProgress(data.session));
  }, [data, sessionId]));

  function openAction(pathname: '/activities/formation/in-situ/saigneur' | '/activities/formation/in-situ/evaluation') {
    if (!data) return;
    if (!refreshInSituAccess(data.session.id)) { setAllowed(false); return; }
    router.push({ pathname, params: { session: data.session.id } });
  }

  return (
    <TrainingPage eyebrow="PERFECTIONNEMENT IN SITU" title={data?.session.name ?? 'Session introuvable'} hint={data ? `${data.village.name} · ${data.plantation.name}` : undefined} image={IN_SITU_BANNER_IMAGE}>
      {data && progress ? (
        <>
          <SectionHeading title="La session en bref" />
          <View style={[styles.summary, { backgroundColor: theme.background, borderColor: theme.backgroundSelected }]}>
            <View style={[styles.summaryIcon, { backgroundColor: `${theme.primary}17` }]}>
              <SymbolView name={{ ios: 'calendar', android: 'event' }} size={22} tintColor={theme.primary} />
            </View>
            <View style={styles.summaryCopy}>
              <ThemedText type="smallBold" themeColor="primary" style={styles.eyebrow}>DATE DE FORMATION</ThemedText>
              <ThemedText style={styles.summaryDate}>{formatLongDate(date)} {date.getFullYear()}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">{data.section.name} · {data.village.name}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">{data.section.lotName}</ThemedText>
            </View>
          </View>

          <SectionHeading title="Actions" hint={`${progress.total} saigneurs`} />
          {allowed ? (
            <View style={styles.actionsRow}>
              <ActionTile
                title="Saigneur"
                meta={started ? `${progress.present} / ${progress.total} présents` : `Le ${formatShortDate(date)}`}
                progress={started ? percentOf(progress.present, progress.total) : undefined}
                icon={{ ios: 'person.3.fill', android: 'groups' }}
                disabled={!started}
                onPress={() => openAction('/activities/formation/in-situ/saigneur')}
              />
              {/* Only present saigneurs are evaluated: locked until someone is
                  marked present, and counted out of those present. */}
              <ActionTile
                title="Évaluation"
                meta={progress.present > 0 ? `${progress.evaluated} / ${progress.present} évalués` : 'Pointez d’abord les présents'}
                progress={progress.present > 0 ? percentOf(progress.evaluated, progress.present) : undefined}
                icon={{ ios: 'graduationcap.fill', android: 'school' }}
                disabled={progress.present === 0}
                onPress={() => openAction('/activities/formation/in-situ/evaluation')}
              />
            </View>
          ) : (
            <InSituAccessRequired />
          )}
        </>
      ) : (
        <ThemedText themeColor="textSecondary">Cette session n’est pas disponible.</ThemedText>
      )}
    </TrainingPage>
  );
}

const styles = StyleSheet.create({
  summary: { borderWidth: 1, borderRadius: 20, padding: Spacing.three, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  summaryIcon: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: Spacing.half },
  eyebrow: { fontSize: 11, lineHeight: 16, letterSpacing: 0.7 },
  summaryDate: { fontSize: 19, lineHeight: 26, fontWeight: '700' },
  actionsRow: { flexDirection: 'row', gap: Spacing.three },
});
