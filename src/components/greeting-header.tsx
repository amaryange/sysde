import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { formatLongDate } from '@/lib/date';

import { ThemedText } from './themed-text';

type GreetingHeaderProps = {
  name: string;
  /** Injectable so the header can be rendered for a fixed day in tests. */
  today?: Date;
};

export function GreetingHeader({ name, today }: GreetingHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isTablet = useIsTablet();

  return (
    <View
      style={[
        styles.header,
        { backgroundColor: theme.primary, paddingTop: insets.top + Spacing.two },
      ]}>
      <ThemedText
        type="subtitle"
        numberOfLines={1}
        style={[styles.greeting, isTablet && styles.greetingTablet, { color: theme.onPrimary }]}>
        Bonjour, {name}
      </ThemedText>

      <ThemedText type="small" style={[styles.date, { color: theme.onPrimary }]}>
        {formatLongDate(today ?? new Date())}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.one,
  },
  greeting: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '700',
  },
  greetingTablet: {
    fontSize: 32,
    lineHeight: 40,
  },
  date: {
    opacity: 0.85,
  },
});
