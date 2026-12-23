import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { LinearProgressBar } from './linear-progress-bar';
import { ThemedText } from './themed-text';

type PresenceSummaryProps = {
  title: string;
  /** Prepended to the present / absent counts, e.g. the sheet's date. */
  context?: string;
  presentCount: number;
  total: number;
  onMarkEveryone: (present: boolean) => void;
  /** The sheet is submitted: the bulk toggle gives way to a locked notice. */
  locked?: boolean;
};

/** Heading of an attendance sheet: counts, progress and the bulk toggle. */
export function PresenceSummary({ title, context, presentCount, total, onMarkEveryone, locked }: PresenceSummaryProps) {
  const theme = useTheme();
  const absentCount = total - presentCount;
  const progress = total > 0 ? Math.round((presentCount / total) * 100) : 0;
  const allPresent = total > 0 && presentCount === total;

  return (
    <View style={styles.progressBlock}>
      <View style={styles.progressHeading}>
        <View style={styles.progressCopy}>
          <ThemedText style={styles.heading}>{title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {context ? `${context} · ` : ''}
            {`${presentCount} présent${presentCount > 1 ? 's' : ''} · ${absentCount} absent${absentCount > 1 ? 's' : ''}`}
          </ThemedText>
        </View>
        <View style={[styles.progressCount, { backgroundColor: `${theme.primary}17` }]}>
          <ThemedText type="smallBold" themeColor="primary">{presentCount}/{total}</ThemedText>
        </View>
      </View>
      <LinearProgressBar progress={progress} color={theme.primary} trackColor={theme.backgroundSelected} />
      {locked ? (
        <View style={styles.lockedNotice}>
          <SymbolView name={{ ios: 'lock.fill', android: 'lock' }} size={14} tintColor={theme.textSecondary} />
          <ThemedText type="small" themeColor="textSecondary">Liste validée · non modifiable</ThemedText>
        </View>
      ) : (
        <Pressable
          onPress={() => onMarkEveryone(!allPresent)}
          hitSlop={8}
          accessibilityRole="button"
          style={styles.bulkAction}>
          <ThemedText type="smallBold" themeColor="primary">
            {allPresent ? 'Tout marquer absent' : 'Tout marquer présent'}
          </ThemedText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  progressBlock: { gap: Spacing.three, marginBottom: Spacing.one },
  progressHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  progressCopy: { flex: 1, gap: Spacing.half },
  progressCount: { minWidth: 56, paddingHorizontal: Spacing.two, paddingVertical: Spacing.two, borderRadius: 12, alignItems: 'center' },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '700' },
  bulkAction: { alignSelf: 'flex-end' },
  lockedNotice: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: Spacing.one },
});
