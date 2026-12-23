import { SymbolView } from 'expo-symbols';
import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

type BlockTab = { id: string; label: string; complete: boolean };

type BlockTabsProps = {
  blocks: readonly BlockTab[];
  current: number;
  onSelect: (index: number) => void;
};

/**
 * The report's six blocks, free to visit in any order. Each shows whether it
 * is complete, so the agent sees what is left without opening every block.
 */
export function BlockTabs({ blocks, current, onSelect }: BlockTabsProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offsets = useRef<number[]>([]);

  // Keeps the active tab in view on a phone, where the row scrolls.
  useEffect(() => {
    const x = offsets.current[current];
    if (x !== undefined) scrollRef.current?.scrollTo({ x: Math.max(0, x - Spacing.four), animated: true });
  }, [current]);

  return (
    <View style={[styles.bar, { backgroundColor: theme.background, borderBottomColor: theme.backgroundSelected }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.row, isTablet && styles.rowTablet]}
        accessibilityRole="tablist">
        {blocks.map((block, index) => {
          const active = index === current;
          const color = active ? theme.onPrimary : block.complete ? theme.primary : theme.text;
          return (
            <Pressable
              key={block.id}
              onLayout={(event) => {
                offsets.current[index] = event.nativeEvent.layout.x;
              }}
              onPress={() => onSelect(index)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Bloc ${index + 1} sur ${blocks.length} : ${block.label}, ${block.complete ? 'complet' : 'à compléter'}`}
              style={({ pressed }) => [
                styles.tab,
                isTablet && styles.tabTablet,
                {
                  backgroundColor: active ? theme.primary : theme.backgroundElement,
                },
                pressed && !active && styles.pressed,
              ]}>
              {block.complete ? (
                <SymbolView name={{ ios: 'checkmark.circle.fill', android: 'check_circle' }} size={18} tintColor={color} />
              ) : (
                <View style={[styles.number, { borderColor: color }]}>
                  <ThemedText type="smallBold" style={[styles.numberText, { color }]}>
                    {index + 1}
                  </ThemedText>
                </View>
              )}
              <ThemedText type="smallBold" numberOfLines={1} style={[styles.label, isTablet && styles.labelTablet, { color }]}>
                {block.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderBottomWidth: StyleSheet.hairlineWidth },
  row: { gap: Spacing.two, paddingHorizontal: Spacing.four, paddingVertical: Spacing.three },
  rowTablet: { flexGrow: 1, justifyContent: 'center' },
  tab: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
  },
  tabTablet: { minHeight: 52, paddingHorizontal: Spacing.four },
  number: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  numberText: { fontSize: 11, lineHeight: 14 },
  label: { fontSize: 14 },
  labelTablet: { fontSize: 16 },
  pressed: { opacity: 0.72 },
});
