import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing, TabletBreakpoint } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const LOGO_SIZE = 168;

export default function AboutScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isTablet = width >= TabletBreakpoint;
  const heroHeight = Math.max(245, Math.min(height * 0.32, 310));

  return (
    <ScrollView
      style={{ backgroundColor: theme.primary }}
      contentContainerStyle={styles.screen}
      showsVerticalScrollIndicator={false}>
      <View style={[styles.hero, { height: heroHeight, paddingTop: insets.top + Spacing.two }]}>
        <View style={[styles.header, isTablet && styles.headerTablet]}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Retour aux paramètres"
            style={styles.backButton}>
            <SymbolView
              name={{ ios: 'arrow.left', android: 'arrow_back' }}
              size={25}
              tintColor={theme.onPrimary}
            />
          </Pressable>
          <ThemedText style={[styles.headerTitle, { color: theme.onPrimary }]}>
            À propos
          </ThemedText>
        </View>
      </View>

      <View style={[styles.body, { backgroundColor: theme.background }]}>
        <View style={[styles.logoFrame, { borderColor: theme.primary, backgroundColor: '#FFFFFF' }]}>
          <Image
            source={require('@/assets/images/logo_hevea.png')}
            style={styles.logo}
            contentFit="contain"
            accessibilityLabel="Logo de l’application SYSDE"
          />
        </View>

        <View style={[styles.content, isTablet && styles.contentTablet]}>
          <ThemedText style={styles.sectionTitle}>À propos de l’application</ThemedText>
          <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />

          <ThemedText style={styles.appName}>Mon Assist. Hévéa</ThemedText>
          <ThemedText style={[styles.description, { color: theme.textSecondary }]}>
            Plateforme d’Assistance Technique aux Planteurs d’Hévéa
          </ThemedText>
          <ThemedText style={styles.version}>Version 001</ThemedText>

          <ThemedText style={[styles.sponsors, { color: theme.textSecondary }]}>
            Propulsée par <ThemedText style={styles.sponsorName}>FIRCA</ThemedText>
            {' et '}<ThemedText style={styles.sponsorName}>APROMAC</ThemedText>
          </ThemedText>
        </View>

        <View
          style={[
            styles.footerLine,
            { backgroundColor: theme.primary, marginBottom: insets.bottom + Spacing.two },
          ]}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1 },
  hero: { paddingHorizontal: Spacing.four },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four, minHeight: 56 },
  headerTablet: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  backButton: { width: 48, height: 48, alignItems: 'flex-start', justifyContent: 'center' },
  headerTitle: { fontSize: 26, lineHeight: 34, fontWeight: '700' },
  body: {
    flexGrow: 1,
    borderTopLeftRadius: 56,
    borderTopRightRadius: 56,
    paddingTop: LOGO_SIZE / 2 + Spacing.four,
    alignItems: 'center',
  },
  logoFrame: {
    position: 'absolute',
    top: -LOGO_SIZE / 2,
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE / 2,
    borderWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 152, height: 128 },
  content: { width: '100%', paddingHorizontal: Spacing.four, alignItems: 'center' },
  contentTablet: { maxWidth: 640 },
  sectionTitle: { fontSize: 21, lineHeight: 28, fontWeight: '600', textAlign: 'center' },
  divider: { width: '100%', height: StyleSheet.hairlineWidth, marginTop: Spacing.three },
  appName: { fontSize: 28, lineHeight: 36, fontWeight: '800', textAlign: 'center', marginTop: Spacing.five },
  description: { fontSize: 17, lineHeight: 25, textAlign: 'center', marginTop: Spacing.three },
  version: { fontSize: 18, lineHeight: 26, fontWeight: '700', marginTop: Spacing.four },
  sponsors: { fontSize: 16, lineHeight: 24, textAlign: 'center', marginTop: Spacing.six },
  sponsorName: { fontWeight: '800', textDecorationLine: 'underline' },
  footerLine: { width: '100%', height: 4, marginTop: 'auto' },
});
