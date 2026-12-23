import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';

import { ThemedText } from './themed-text';

type SectionHeadingProps = {
  title: string;
  /** Sits beside the title as context, not below it as a second heading. */
  hint?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionHeading({ title, hint, actionLabel, onAction }: SectionHeadingProps) {
  return (
    <View style={styles.row}>
      {/* Takes the slack and truncates on one line, so a long title pushes the
          hint rather than wrapping under it. */}
      <ThemedText
        type="smallBold"
        numberOfLines={1}
        accessibilityRole="header"
        style={styles.title}>
        {title}
      </ThemedText>

      {hint && (
        <ThemedText
          type="smallBold"
          themeColor="primary"
          numberOfLines={1}
          style={styles.hint}>
          {hint}
        </ThemedText>
      )}

      {actionLabel && onAction && (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <ThemedText type="smallBold" themeColor="primary">
            {actionLabel}
          </ThemedText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  title: {
    flex: 1,
    fontSize: 17,
    lineHeight: 24,
  },
  hint: {
    // Never gives ground: the title truncates first, so the figure stays whole
    // and pinned to the right edge.
    flexShrink: 0,
    fontSize: 15,
    lineHeight: 22,
  },
});
