import { useRouter, type Href } from 'expo-router';
import type { SymbolViewProps } from 'expo-symbols';
import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { ListCard } from '@/components/list-card';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing, TabletBreakpoint } from '@/constants/theme';

const ACTIVITIES = [
  {
    title: "Programme d'activités",
    subtitle: "Contenu des différents programmes d'activités",
    icon: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
    route: '/activities/programme',
  },
  {
    title: 'Formation à la saignée',
    subtitle: 'Contenu de la formation initiale à la saignée',
    icon: { ios: 'graduationcap.fill', android: 'school', web: 'school' },
    route: '/activities/formation',
  },
  {
    title: 'Visite de plantation',
    subtitle: 'Contenu de la visite de plantation',
    icon: { ios: 'leaf.fill', android: 'eco', web: 'eco' },
    route: '/activities/plantation',
  },
  {
    title: 'Rencontre technique',
    subtitle: 'Contenu de la rencontre technique',
    icon: { ios: 'person.2.fill', android: 'group', web: 'group' },
    route: '/activities/rencontre',
  },
] as const satisfies readonly {
  title: string;
  subtitle: string;
  icon: SymbolViewProps['name'];
  route: Href;
}[];

export default function ActivitiesScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= TabletBreakpoint;

  return (
    <ThemedView style={styles.root}>
      <AppHeader />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          isTablet && styles.contentTablet,
          { paddingBottom: BottomTabInset + Spacing.four },
        ]}>
        {ACTIVITIES.map((activity) => (
          <ListCard
            key={activity.title}
            title={activity.title}
            subtitle={activity.subtitle}
            icon={activity.icon}
            onPress={() => router.push(activity.route)}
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
