import { useRouter, type Href } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { type ActivityIconName } from '@/components/activity-icon';
import { AppHeader } from '@/components/app-header';
import { ModuleList } from '@/components/module-list';
import { PlantationBanner } from '@/components/plantation-banner';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { hasMeetingAccess } from '@/lib/meeting-permissions';
import { hasPlantationAccess } from '@/lib/plantation-permissions';
import { hasTrainingAccess } from '@/lib/training-permissions';

const ACTIVITIES = [
  {
    title: "Programme d'activités",
    subtitle: "Contenu des différents programmes d'activités",
    icon: 'programme',
    route: '/activities/programme',
  },
  {
    title: 'Formation à la saignée',
    subtitle: 'Contenu de la formation initiale à la saignée',
    icon: 'formation',
    route: '/activities/formation',
  },
  {
    title: 'Visite de plantation',
    subtitle: 'Contenu de la visite de plantation',
    icon: 'plantation',
    route: '/activities/plantation',
  },
  {
    title: 'Rencontre technique',
    subtitle: 'Contenu de la rencontre technique',
    icon: 'rencontre',
    route: '/activities/rencontre',
  },
] as const satisfies readonly {
  title: string;
  subtitle: string;
  icon: ActivityIconName;
  route: Href;
}[];

export default function ActivitiesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const activities = ACTIVITIES.filter((activity) => {
    if (activity.route === '/activities/formation') return hasTrainingAccess(user?.role);
    if (activity.route === '/activities/plantation') return hasPlantationAccess(user?.role);
    if (activity.route === '/activities/rencontre') return hasMeetingAccess(user?.role);
    return true;
  });

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      {/* `flexGrow` rather than `flex` on the content: the banner and the list
          stretch into whatever is left over, and the page falls back to
          scrolling on a viewport too short to hold them at their minimums. */}
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: BottomTabInset + Spacing.four }]}
        showsVerticalScrollIndicator={false}>
        <PlantationBanner
          eyebrow="PLANTATION D'HÉVÉAS"
          title="Activités"
          hint={`${activities.length} modules pour le suivi des planteurs`}
        />

        <ModuleList
          variant="grid"
          items={activities.map((activity) => ({
            key: activity.title,
            icon: activity.icon,
            title: activity.title,
            subtitle: activity.subtitle,
            onPress: () => router.push(activity.route),
          }))}
        />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: Spacing.four,
  },
});
