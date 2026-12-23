import { useRouter, type Href } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { toast } from 'sonner-native';

import { type ActivityIconName } from '@/components/activity-icon';
import { AppHeader } from '@/components/app-header';
import { ModuleList } from '@/components/module-list';
import { PlantationBanner } from '@/components/plantation-banner';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { canAccessPlantation, type PlantationActivity } from '@/lib/plantation-permissions';

const ITEMS = [
  {
    title: 'Visite de plantation',
    activity: 'visits',
    subtitle: 'Relevé des visites par plantation',
    icon: 'plantation',
    route: '/activities/plantation/visits',
  },
  {
    title: "Visite d'intervention",
    activity: 'intervention',
    subtitle: 'Suivi des interventions réalisées sur la plantation',
    icon: 'intervention',
  },
  {
    title: 'Visite de conformité',
    activity: 'conformite',
    subtitle: 'Contrôle de conformité de la plantation',
    icon: 'conformite',
    route: '/activities/plantation/conformite',
  },
  {
    title: 'Découverte du verger',
    activity: 'verger',
    subtitle: 'Relevé GPS du périmètre',
    icon: 'verger',
    route: '/activities/plantation/verger',
  },
] as const satisfies readonly {
  title: string;
  activity: PlantationActivity;
  subtitle: string;
  icon: ActivityIconName;
  route?: Href;
}[];

export default function PlantationMenuScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const items = ITEMS.filter((item) => canAccessPlantation(user?.role, item.activity));

  function openItem(item: (typeof ITEMS)[number]) {
    if ('route' in item) {
      router.push(item.route);
      return;
    }

    toast.info(item.title, { description: `Le contenu du module « ${item.title} » sera ajouté à la prochaine étape.` });
  }

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: BottomTabInset + Spacing.four }]}
        showsVerticalScrollIndicator={false}>
        <PlantationBanner
          eyebrow="ACTIVITÉS"
          title="Visite de plantation"
          hint={`${user?.roleLabel} · ${items.length} module${items.length > 1 ? 's' : ''} de terrain`}
          onBack={() => router.back()}
          scene="releve"
        />

        {/* Both entries inherit the plantation module's laterite accent from
            the main Activities screen, so the parent colour remains visible
            throughout the drill-down. */}
        <ModuleList
          items={items.map((item) => ({
            key: item.title,
            icon: item.icon,
            title: item.title,
            subtitle: item.subtitle,
            accent: 'laterite' as const,
            onPress: () => openItem(item),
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
