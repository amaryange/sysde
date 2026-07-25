import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { ProgressRing } from '@/components/progress-ring';
import { StatCard } from '@/components/stat-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing, TabletBreakpoint } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const SECTIONS = [
  { key: 'formations', label: 'Formations', icon: { ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' } },
  { key: 'rencontres', label: 'Rencontres', icon: { ios: 'person.2.fill', android: 'group', web: 'group' } },
  { key: 'visites', label: 'Visites', icon: { ios: 'doc.text.fill', android: 'description', web: 'description' } },
] as const satisfies readonly { key: string; label: string; icon: SymbolViewProps['name'] }[];

type SectionKey = (typeof SECTIONS)[number]['key'];
type ColorKey = 'statusPending' | 'primary' | 'statusLate';

const STATUS_META: { label: string; colorKey: ColorKey; icon: SymbolViewProps['name'] }[] = [
  { label: 'EN ATTENTE', colorKey: 'statusPending', icon: { ios: 'clock.fill', android: 'schedule', web: 'schedule' } },
  {
    label: 'TERMINÉS',
    colorKey: 'primary',
    icon: { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
  },
  {
    label: 'EN RETARD',
    colorKey: 'statusLate',
    icon: { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' },
  },
];

const STATUSES: Record<SectionKey, { count: number; percent: number }[]> = {
  formations: [
    { count: 0, percent: 0 },
    { count: 5, percent: 56 },
    { count: 4, percent: 44 },
  ],
  rencontres: [
    { count: 2, percent: 20 },
    { count: 8, percent: 73 },
    { count: 1, percent: 9 },
  ],
  visites: [
    { count: 3, percent: 25 },
    { count: 6, percent: 50 },
    { count: 3, percent: 25 },
  ],
};

function HeroStat({ icon, count, label }: { icon: SymbolViewProps['name']; count: number; label: string }) {
  const theme = useTheme();

  return (
    <View style={[styles.heroStat, { backgroundColor: 'rgba(255,255,255,0.14)' }]}>
      <SymbolView name={icon} size={16} tintColor={theme.onPrimary} />
      <View>
        <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
          {count}
        </ThemedText>
        <ThemedText type="small" style={styles.heroStatLabel}>
          {label}
        </ThemedText>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= TabletBreakpoint;

  const [activeSection, setActiveSection] = useState<SectionKey>('formations');

  const overallProgress = 37;
  const statuses = STATUSES[activeSection];

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          isTablet && styles.contentTablet,
          { paddingBottom: BottomTabInset + Spacing.four },
        ]}>
        <View style={[styles.heroCard, { backgroundColor: theme.primary }]}>
          <ProgressRing
            progress={overallProgress}
            size={112}
            strokeWidth={10}
            color={theme.onPrimary}
            trackColor="rgba(255,255,255,0.25)">
            <ThemedText type="title" style={[styles.heroValue, { color: theme.onPrimary }]}>
              {overallProgress}
            </ThemedText>
            <ThemedText type="small" style={styles.heroValueLabel}>
              % effectués
            </ThemedText>
          </ProgressRing>

          <View style={styles.heroStats}>
            <HeroStat
              icon={{ ios: 'hourglass', android: 'hourglass_empty', web: 'hourglass_empty' }}
              count={17}
              label="Non traités"
            />
            <HeroStat
              icon={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
              count={10}
              label="Traités"
            />
          </View>
        </View>

        <View style={[styles.pillRow, { backgroundColor: theme.backgroundElement }]}>
          {SECTIONS.map((section) => {
            const isActive = section.key === activeSection;
            return (
              <Pressable
                key={section.key}
                onPress={() => setActiveSection(section.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                style={[styles.pillItem, isActive && { backgroundColor: theme.primary }]}>
                <SymbolView name={section.icon} size={16} tintColor={isActive ? theme.onPrimary : theme.textSecondary} />
                <ThemedText
                  type="smallBold"
                  style={{ color: isActive ? theme.onPrimary : theme.textSecondary }}>
                  {section.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.statGrid, isTablet && styles.statGridTablet]}>
          {STATUS_META.map((meta, index) => (
            <StatCard
              key={meta.label}
              label={meta.label}
              icon={meta.icon}
              count={statuses[index].count}
              percent={statuses[index].percent}
              color={theme[meta.colorKey]}
            />
          ))}
        </View>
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
    maxWidth: 1100,
    width: '100%',
    alignSelf: 'center',
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    borderRadius: Spacing.five,
    padding: Spacing.four,
    ...Platform.select({
      web: { boxShadow: '0 8px 20px rgba(0, 0, 0, 0.12)' },
      default: {
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
      },
    }),
  },
  heroValue: {
    fontSize: 32,
    lineHeight: 36,
  },
  heroValueLabel: {
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  heroStats: {
    flex: 1,
    gap: Spacing.two,
  },
  heroStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.three,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  heroStatLabel: {
    color: 'rgba(255,255,255,0.75)',
  },
  pillRow: {
    flexDirection: 'row',
    borderRadius: Spacing.four,
    padding: Spacing.one,
    gap: Spacing.one,
  },
  pillItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
  statGrid: {
    gap: Spacing.three,
  },
  statGridTablet: {
    flexDirection: 'row',
  },
});
