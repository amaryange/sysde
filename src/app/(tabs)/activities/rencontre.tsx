import { Redirect, useRouter } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { toast } from 'sonner-native';

import { type ActivityIconName } from '@/components/activity-icon';
import { AppHeader } from '@/components/app-header';
import { ModuleList } from '@/components/module-list';
import { PlantationBanner } from '@/components/plantation-banner';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { canAccessMeeting, hasMeetingAccess, type MeetingActivity } from '@/lib/meeting-permissions';

const MEETING_MODULES = [
  {
    activity: 'vulgarisation',
    title: 'Groupe de vulgarisation',
    subtitle: 'Rencontres de proximité et partage de pratiques',
    icon: 'rencontre',
  },
  {
    activity: 'conference',
    title: 'Conférence thématique',
    subtitle: 'Sessions consacrées à un thème technique',
    icon: 'formation',
  },
  {
    activity: 'voyage',
    title: "Voyage d'étude",
    subtitle: "Visites d'échange et découverte sur le terrain",
    icon: 'verger',
  },
  {
    activity: 'foire',
    title: 'Foire aux régisseurs',
    subtitle: 'Rencontre et valorisation des acteurs du secteur',
    icon: 'programme',
  },
] as const satisfies readonly {
  activity: MeetingActivity;
  title: string;
  subtitle: string;
  icon: ActivityIconName;
}[];

export default function RencontreScreen() {
  const router = useRouter();
  const { user } = useAuth();

  // Covers deep links: the entry points already hide the module from these roles.
  if (!hasMeetingAccess(user?.role)) return <Redirect href="/activities" />;

  const modules = MEETING_MODULES.filter((module) => canAccessMeeting(user?.role, module.activity));

  function openModule(title: string) {
    toast.info(title, { description: `Le contenu du module « ${title} » sera ajouté à la prochaine étape.`, duration: 7000 });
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
          title="Rencontre technique"
          hint={`${modules.length} ${modules.length > 1 ? 'formats' : 'format'} de rencontre`}
          onBack={() => router.back()}
          scene="plantation"
        />

        <ModuleList
          items={modules.map((module) => ({
            key: module.title,
            icon: module.icon,
            title: module.title,
            subtitle: module.subtitle,
            accent: 'blue' as const,
            onPress: () => openModule(module.title),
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
