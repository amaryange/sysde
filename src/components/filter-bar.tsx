import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type FilterBarProps = {
  searchValue: string;
  onChangeSearch: (value: string) => void;
  searchPlaceholder: string;
  sectionLabel: string;
  sectionValue: string;
  onPressSection?: () => void;
};

export function FilterBar({
  searchValue,
  onChangeSearch,
  searchPlaceholder,
  sectionLabel,
  sectionValue,
  onPressSection,
}: FilterBarProps) {
  const theme = useTheme();
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <View style={styles.filters}>
      <View
        style={[
          styles.searchField,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: isSearchFocused ? theme.primary : 'transparent',
          },
        ]}>
        <SymbolView
          name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
          size={18}
          tintColor={theme.textSecondary}
        />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          value={searchValue}
          onChangeText={onChangeSearch}
          placeholder={searchPlaceholder}
          placeholderTextColor={theme.textSecondary}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
        />
      </View>

      <Pressable
        onPress={onPressSection}
        disabled={!onPressSection}
        style={[styles.sectionField, { backgroundColor: theme.backgroundElement }]}
        accessibilityRole="button">
        <ThemedText type="small" themeColor="textSecondary">
          {sectionLabel}
        </ThemedText>
        <ThemedText type="smallBold" style={styles.sectionValue}>
          {sectionValue}
        </ThemedText>
        <SymbolView
          name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }}
          size={16}
          tintColor={theme.textSecondary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  filters: {
    gap: Spacing.two,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.three,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.three,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  sectionField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    height: 48,
  },
  sectionValue: {
    flex: 1,
  },
});
