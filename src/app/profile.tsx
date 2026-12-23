import { useRouter } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing, TabletBreakpoint } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';

const AVATAR_SIZE = 164;

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const details: readonly {
    label: string;
    value: string;
    icon: SymbolViewProps['name'];
  }[] = [
    {
      label: 'Nom',
      value: user?.name ?? '',
      icon: { ios: 'person.fill', android: 'person' },
    },
    {
      label: 'Type agent',
      value: user?.roleLabel ?? '',
      icon: { ios: 'person.text.rectangle.fill', android: 'badge' },
    },
    {
      label: "Nom d’utilisateur",
      value: user?.username ?? '',
      icon: { ios: 'person.crop.circle.fill', android: 'account_circle' },
    },
    {
      label: 'Secteur',
      value: user?.sector ?? '',
      icon: { ios: 'mappin.circle.fill', android: 'location_on' },
    },
  ];
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isTablet = width >= TabletBreakpoint;
  const heroHeight = Math.max(260, Math.min(height * 0.35, 340));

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
            Profil : {user?.roleLabel.toLocaleLowerCase('fr-FR')}
          </ThemedText>
        </View>
      </View>

      <View style={[styles.body, { backgroundColor: theme.background }]}>
        <View style={[styles.avatarFrame, { borderColor: theme.primary, backgroundColor: theme.background }]}>
          <View style={[styles.avatarInner, { borderColor: theme.primary, backgroundColor: '#FFFFFF' }]}>
            <Image
              source={require('@/assets/images/profile-agent.png')}
              style={styles.avatarImage}
              contentFit="cover"
              accessibilityLabel="Illustration du profil de l’agent"
            />
          </View>
        </View>

        <View style={[styles.details, isTablet && styles.detailsTablet]}>
          <ThemedText style={styles.sectionTitle}>Informations personnelles</ThemedText>

          {details.map((detail) => (
            <View
              key={detail.label}
              style={[styles.detailRow, { borderBottomColor: theme.backgroundSelected }]}
              accessible
              accessibilityLabel={`${detail.label} : ${detail.value}`}>
              <View style={styles.detailLabel}>
                <SymbolView name={detail.icon} size={16} tintColor={theme.primary} />
                <ThemedText style={[styles.labelText, { color: theme.primary }]}>
                  {detail.label} :
                </ThemedText>
              </View>
              <ThemedText style={styles.detailValue}>{detail.value}</ThemedText>
            </View>
          ))}
        </View>

        <View style={[styles.footerLine, { backgroundColor: theme.primary, marginBottom: insets.bottom + Spacing.two }]} />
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
    borderTopLeftRadius: 72,
    borderTopRightRadius: 72,
    paddingTop: AVATAR_SIZE / 2 + 28,
    alignItems: 'center',
  },
  avatarFrame: {
    position: 'absolute',
    top: -AVATAR_SIZE / 2 - 10,
    width: AVATAR_SIZE + 20,
    height: AVATAR_SIZE + 20,
    borderRadius: (AVATAR_SIZE + 20) / 2,
    borderWidth: 5,
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInner: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 2,
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  details: { width: '100%', paddingHorizontal: Spacing.four },
  detailsTablet: { maxWidth: 720 },
  sectionTitle: {
    textAlign: 'center',
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '600',
    marginBottom: Spacing.three,
  },
  detailRow: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: Spacing.two,
  },
  detailLabel: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  labelText: { fontSize: 17, lineHeight: 24, fontWeight: '700' },
  detailValue: { fontSize: 19, lineHeight: 27, flexShrink: 1 },
  footerLine: { width: '100%', height: 4, marginTop: 'auto' },
});
