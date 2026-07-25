import { useRouter, type Href } from 'expo-router';
import type { SymbolViewProps } from 'expo-symbols';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';

import { DetailHeader } from '@/components/detail-header';
import { ListCard } from '@/components/list-card';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing, TabletBreakpoint } from '@/constants/theme';

const ITEMS = [
  {
    title: 'Visite de plantation',
    icon: { ios: 'leaf.fill', android: 'eco', web: 'eco' },
    route: '/activities/plantation/visits',
  },
  {
    title: 'Découverte du verger',
    icon: { ios: 'mountain.2.fill', android: 'landscape', web: 'landscape' },
    route: '/activities/plantation/verger',
  },
] as const satisfies readonly { title: string; icon: SymbolViewProps['name']; route: Href | undefined }[];

export default function PlantationVisitScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= TabletBreakpoint;

  return (
    <ThemedView style={styles.root}>
      <DetailHeader
        title="Visite de plantation"
        icon={{ ios: 'leaf.fill', android: 'eco', web: 'eco' }}
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          isTablet && styles.contentTablet,
          { paddingBottom: BottomTabInset + Spacing.four },
        ]}>
        {ITEMS.map((item) => (
          <ListCard
            key={item.title}
            title={item.title}
            icon={item.icon}
            onPress={item.route ? () => router.push(item.route) : undefined}
          />
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    gap: Spacing.three,
  },
  contentTablet: {
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
});
