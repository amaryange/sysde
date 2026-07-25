import { useRouter, type Href } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { SettingsRow } from '@/components/settings-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing, TabletBreakpoint, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Item = {
  label: string;
  icon: SymbolViewProps['name'];
  route?: Href;
  action?: 'logout';
  tone?: ThemeColor;
};

type Section = {
  title: string;
  items: Item[];
};

const SECTIONS: Section[] = [
  {
    title: 'Compte',
    items: [
      { label: 'Mon profil', icon: { ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' } },
      { label: 'Configuration', icon: { ios: 'gearshape', android: 'settings', web: 'settings' } },
      {
        label: 'Se déconnecter',
        icon: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' },
        action: 'logout',
      },
    ],
  },
  {
    title: 'Synchronisation',
    items: [
      {
        label: 'Mise à jour de planning',
        icon: { ios: 'icloud.and.arrow.down', android: 'cloud_download', web: 'cloud_download' },
      },
      {
        label: 'Envoyer les données au serveur',
        icon: { ios: 'icloud.and.arrow.up', android: 'cloud_upload', web: 'cloud_upload' },
      },
    ],
  },
  {
    title: 'Aide',
    items: [
      { label: 'Aide en ligne', icon: { ios: 'questionmark.circle', android: 'help', web: 'help' } },
      { label: 'À propos', icon: { ios: 'info.circle', android: 'info', web: 'info' } },
    ],
  },
];

function ProfileCard() {
  const theme = useTheme();

  return (
    <View style={styles.profile}>
      <View style={[styles.avatar, { backgroundColor: theme.leafMuted }]}>
        <SymbolView
          name={{ ios: 'person.fill', android: 'person', web: 'person' }}
          size={32}
          tintColor={theme.primary}
        />
      </View>
      <View style={styles.profileText}>
        <ThemedText type="subtitle" style={styles.profileName}>
          Veronique Koua
        </ThemedText>
        <ThemedText type="smallBold" themeColor="textSecondary">
          MONITEUR
        </ThemedText>
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= TabletBreakpoint;

  function handlePress(item: Item) {
    if (item.action === 'logout') {
      router.replace('/');
      return;
    }
    if (item.route) router.push(item.route);
  }

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          isTablet && styles.contentTablet,
          { paddingBottom: BottomTabInset + Spacing.four },
        ]}>
        <ProfileCard />

        {SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.sectionTitle}>
              {section.title}
            </ThemedText>
            {section.items.map((item, index) => (
              <SettingsRow
                key={item.label}
                label={item.label}
                icon={item.icon}
                tone={item.tone}
                hideDivider={index === section.items.length - 1}
                onPress={item.route || item.action ? () => handlePress(item) : undefined}
              />
            ))}
          </View>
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
    gap: Spacing.four,
  },
  contentTablet: {
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: Spacing.two,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
    gap: Spacing.half,
  },
  profileName: {
    fontSize: 22,
    lineHeight: 28,
  },
  section: {
    gap: Spacing.half,
  },
  sectionTitle: {
    marginBottom: Spacing.one,
  },
});
