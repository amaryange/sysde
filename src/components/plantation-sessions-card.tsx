import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDateBadge, formatFullDate } from '@/lib/date';

import { ThemedText } from './themed-text';

export type PlantationSessionItem = {
  id: string;
  name: string;
  /** Last day of the session, shown as the badge and the "Date fin" line. */
  date: Date;
  done: boolean;
  /** e.g. "Perfectionnement à faire" or "Perfectionnement réalisé". */
  status: string;
};

function SessionRow({
  session,
  checking,
  disabled,
  onPress,
}: {
  session: PlantationSessionItem;
  checking: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const badge = formatDateBadge(session.date);
  const statusColor = session.done ? theme.primary : theme.statusPending;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${session.name}, date de fin ${formatFullDate(session.date)}. ${session.status}`}
      accessibilityHint="Vérifie votre position puis ouvre la session"
      accessibilityState={{ busy: checking, disabled }}
      style={({ pressed }) => [styles.session, { backgroundColor: theme.background }, pressed && styles.pressed]}>
      <View style={[styles.badge, { borderRightColor: theme.backgroundSelected }]}>
        <ThemedText style={styles.badgeDay}>{badge.day.padStart(2, '0')}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">{badge.month}</ThemedText>
      </View>
      <View style={styles.sessionCopy}>
        <ThemedText type="smallBold" style={styles.sessionName}>{session.name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
          {checking ? 'Vérification de votre position…' : `Date fin : ${formatFullDate(session.date)}`}
        </ThemedText>
        <View style={styles.statusRow}>
          <SymbolView
            name={session.done
              ? { ios: 'checkmark.circle.fill', android: 'check_circle' }
              : { ios: 'exclamationmark.circle.fill', android: 'error' }}
            size={14}
            tintColor={statusColor}
          />
          <ThemedText type="smallBold" style={[styles.statusText, { color: statusColor }]}>{session.status}</ThemedText>
        </View>
      </View>
      {checking
        ? <ActivityIndicator color={theme.primary} />
        : <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right' }} size={17} tintColor={theme.textSecondary} />}
    </Pressable>
  );
}

type PlantationSessionsCardProps = {
  name: string;
  /** Line under the name, e.g. the village or the planteur. */
  detail: string;
  sessions: readonly PlantationSessionItem[];
  /** Session whose position check is running; the others wait for it. */
  checkingId?: string;
  onOpenSession: (sessionId: string) => void;
};

/** A plantation with its sessions, each opened through a position check. */
export function PlantationSessionsCard({ name, detail, sessions, checkingId, onOpenSession }: PlantationSessionsCardProps) {
  const theme = useTheme();
  return (
    <View style={[styles.plantation, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.plantationHeading}>
        <View style={[styles.plantationIcon, { backgroundColor: `${theme.primary}1F` }]}>
          <SymbolView name={{ ios: 'tree.fill', android: 'park' }} size={20} tintColor={theme.primary} />
        </View>
        <View style={styles.plantationCopy}>
          <ThemedText type="smallBold" style={styles.plantationName}>{name}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">{detail}</ThemedText>
        </View>
      </View>
      {sessions.map((session) => (
        <SessionRow
          key={session.id}
          session={session}
          checking={checkingId === session.id}
          disabled={checkingId !== undefined}
          onPress={() => onOpenSession(session.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  plantation: { borderRadius: 20, padding: Spacing.three, gap: Spacing.two },
  plantationHeading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingBottom: Spacing.one },
  plantationIcon: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  plantationCopy: { flex: 1, gap: Spacing.half },
  plantationName: { fontSize: 16, lineHeight: 22 },
  session: { minHeight: 84, borderRadius: 16, padding: Spacing.three, flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  pressed: { opacity: 0.75 },
  badge: { width: 52, alignItems: 'center', borderRightWidth: StyleSheet.hairlineWidth, paddingRight: Spacing.two },
  badgeDay: { fontSize: 24, lineHeight: 30, fontWeight: '800' },
  sessionCopy: { flex: 1, gap: Spacing.half },
  sessionName: { fontSize: 16, lineHeight: 22 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  statusText: { fontSize: 13, lineHeight: 18 },
});
