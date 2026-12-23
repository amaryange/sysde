import { useRouter, type Href } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { type ActivityIconName } from '@/components/activity-icon';
import { AppHeader } from '@/components/app-header';
import { ModuleList } from '@/components/module-list';
import { PlantationBanner } from '@/components/plantation-banner';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { canAccessTraining, type TrainingActivity } from '@/lib/training-permissions';

const FORMATION_MODULES = [
  {
    title: 'Formation initiale',
    activity: 'initial',
    subtitle: 'Parcours initial de formation à la saignée',
    icon: 'formation',
    kind: 'initial',
  },
  {
    title: 'Perfectionnement in situ',
    activity: 'in-situ',
    subtitle: 'Accompagnement pratique sur le terrain',
    icon: 'verger',
  },
  {
    title: 'Suivi post-perfectionnement',
    activity: 'post-control',
    subtitle: 'Évaluation après le perfectionnement',
    icon: 'programme',
  },
  {
    title: 'Recyclage des saigneurs',
    activity: 'recycling',
    subtitle: 'Une session par an et par groupe, sur 3 jours',
    icon: 'rencontre',
    route: '/activities/formation/recycling',
  },
] as const satisfies readonly {
  title: string;
  activity: TrainingActivity;
  subtitle: string;
  icon: ActivityIconName;
  kind?: 'initial';
  route?: Href;
}[];

export default function FormationScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const modules = FORMATION_MODULES.filter((module) => canAccessTraining(user?.role, module.activity));

  function openModule(module: (typeof FORMATION_MODULES)[number]) {
    if ('route' in module) {
      router.push(module.route);
      return;
    }

    if ('kind' in module) {
      router.push({ pathname: '/activities/formation/sessions', params: { kind: module.kind } });
      return;
    }

    if (module.title === 'Suivi post-perfectionnement') {
      router.push('/activities/formation/post-control');
      return;
    }

    router.push('/activities/formation/in-situ');
  }

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: BottomTabInset + Spacing.four },
        ]}
        showsVerticalScrollIndicator={false}>
        <PlantationBanner
          eyebrow="ACTIVITÉS"
          title="Formation à la saignée"
          hint={`${user?.roleLabel} · ${modules.length} module${modules.length > 1 ? 's' : ''} de formation`}
          onBack={() => router.back()}
          scene="plantation"
        />

        <ModuleList
          items={modules.map((module) => ({
            key: module.title,
            icon: module.icon,
            title: module.title,
            subtitle: module.subtitle,
            accent: 'green' as const,
            onPress: () => openModule(module),
          }))}
        />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flexGrow: 1,
    gap: Spacing.four,
  },
});
