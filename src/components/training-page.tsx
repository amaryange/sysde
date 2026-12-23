import { type ImageSource } from 'expo-image';
import { useRouter } from 'expo-router';
import { type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { BottomTabInset, Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';

import { AppHeader } from './app-header';
import { PlantationBanner } from './plantation-banner';
import { ThemedView } from './themed-view';

type TrainingPageProps = {
  eyebrow: string;
  title: string;
  hint?: string;
  /** Illustration for the banner, in place of the drawn plantation scene. */
  image?: ImageSource;
  children: ReactNode;
};

export function TrainingPage({ eyebrow, title, hint, image, children }: TrainingPageProps) {
  const router = useRouter();
  const isTablet = useIsTablet();

  return (
    <ThemedView style={styles.root}>
      <AppHeader />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: BottomTabInset + Spacing.four }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}>
        <PlantationBanner
          eyebrow={eyebrow}
          title={title}
          hint={hint}
          onBack={() => router.back()}
          scene="plantation"
          image={image}
        />
        <View style={[styles.content, isTablet && styles.contentTablet]}>{children}</View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, gap: Spacing.four },
  content: { width: '100%', paddingHorizontal: Spacing.four, gap: Spacing.three },
  contentTablet: { maxWidth: 800, alignSelf: 'center' },
});
