import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { toast } from 'sonner-native';

import { AppHeader } from '@/components/app-header';
import { BrandWash } from '@/components/brand-wash';
import { LinearProgressBar } from '@/components/linear-progress-bar';
import { PlantationBanner } from '@/components/plantation-banner';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VisitStatusTabs, type VisitStatusTab } from '@/components/visit-status-tabs';
import { BottomTabInset, Spacing } from '@/constants/theme';
import {
  PLANTATION_VISIT_SECTIONS as SECTIONS,
  type PlantationVisit as Plantation,
  type PlantationVisitSection as Section,
} from '@/data/plantation-visits';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { riseIn } from '@/lib/motion';
import { isAgentWithinPlantation } from '@/lib/visit-access';

function VisitSummary({ completed, total }: { completed: number; total: number }) {
  const theme = useTheme();
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
  const remaining = total - completed;

  return (
    <View style={[styles.summary, { backgroundColor: theme.backgroundElement }]}>
      <BrandWash />

      {/* The background sits on the unpadded outer surface so its percentage
          width covers the whole card. Padding belongs to this inner layer. */}
      <View style={styles.summaryContent}>
        <View style={styles.summaryTop}>
          <View style={[styles.summaryIcon, { backgroundColor: `${theme.primary}1F` }]}>
            <SymbolView
              name={{ ios: 'checklist', android: 'fact_check' }}
              size={26}
              tintColor={theme.primary}
            />
          </View>

          <View style={styles.summaryCopy}>
            <ThemedText type="smallBold" style={styles.summaryTitle}>
              Progression des visites
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {remaining > 0
                ? `${remaining} plantation${remaining > 1 ? 's' : ''} reste${remaining > 1 ? 'nt' : ''} à visiter`
                : 'Toutes les plantations ont été visitées'}
            </ThemedText>
          </View>

          <ThemedText style={[styles.summaryPercent, { color: theme.primary }]}>
            {progress}%
          </ThemedText>
        </View>

        <LinearProgressBar
          progress={progress}
          color={theme.primary}
          trackColor={theme.backgroundSelected}
          height={7}
        />

        <View style={styles.summaryStats}>
          <SummaryStat color={theme.primary} value={completed} label="Terminée" plural={completed > 1} />
          <View style={[styles.summaryDivider, { backgroundColor: theme.backgroundSelected }]} />
          <SummaryStat color={theme.statusLate} value={remaining} label="À visiter" />
        </View>
      </View>
    </View>
  );
}

function SummaryStat({
  color,
  value,
  label,
  plural = false,
}: {
  color: string;
  value: number;
  label: string;
  plural?: boolean;
}) {
  return (
    <View style={styles.summaryStat}>
      <View style={[styles.statDot, { backgroundColor: color }]} />
      <ThemedText type="smallBold">{value}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}{plural ? 's' : ''}
      </ThemedText>
    </View>
  );
}

function SectionScopeControls({
  section,
  query,
  onChangeQuery,
  onOpenSections,
}: {
  section: Section;
  query: string;
  onChangeQuery: (value: string) => void;
  onOpenSections: () => void;
}) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const plantationCount = section.plantations.length;

  return (
    <View style={[styles.scopeControls, isTablet && styles.scopeControlsTablet]}>
      <View style={styles.scopeControl}>
        <ThemedText type="smallBold" themeColor="primary" style={styles.controlLabel}>
          SECTION ACTIVE
        </ThemedText>

        <Pressable
          onPress={onOpenSections}
          accessibilityRole="button"
          accessibilityLabel={`Changer de section. Section actuelle ${section.shortName}`}
          style={({ pressed }) => [
            styles.sectionSelector,
            { backgroundColor: theme.backgroundElement },
            pressed && styles.controlPressed,
          ]}>
          <View style={[styles.controlIcon, { backgroundColor: `${theme.primary}1F` }]}>
            <SymbolView
              name={{ ios: 'map.fill', android: 'map' }}
              size={22}
              tintColor={theme.primary}
            />
          </View>

          <View style={styles.sectionCopy}>
            <ThemedText type="smallBold" numberOfLines={1} style={styles.sectionName}>
              {section.shortName}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
              {plantationCount} plantation{plantationCount > 1 ? 's' : ''} disponible{plantationCount > 1 ? 's' : ''}
            </ThemedText>
          </View>

          <View style={[styles.selectorAffordance, { backgroundColor: theme.backgroundSelected }]}>
            <SymbolView
              name={{ ios: 'chevron.up.chevron.down', android: 'unfold_more' }}
              size={17}
              tintColor={theme.textSecondary}
            />
          </View>
        </Pressable>
      </View>

      <View style={styles.scopeControl}>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.controlLabel}>
          RECHERCHE
        </ThemedText>

        <View
          style={[
            styles.searchField,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: isSearchFocused ? theme.primary : 'transparent',
            },
          ]}>
          <SymbolView
            name={{ ios: 'magnifyingglass', android: 'search' }}
            size={20}
            tintColor={isSearchFocused ? theme.primary : theme.textSecondary}
          />
          <TextInput
            value={query}
            onChangeText={onChangeQuery}
            placeholder={`Rechercher dans ${section.shortName}`}
            placeholderTextColor={theme.textSecondary}
            style={[styles.searchInput, { color: theme.text }]}
            returnKeyType="search"
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => onChangeQuery('')}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Effacer la recherche">
              <SymbolView
                name={{ ios: 'xmark.circle.fill', android: 'cancel' }}
                size={20}
                tintColor={theme.textSecondary}
              />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

function SectionDrawer({
  sections,
  selectedId,
  onSelect,
  onClose,
}: {
  sections: readonly Section[];
  selectedId?: string;
  onSelect: (sectionId: string) => void;
  onClose: () => void;
}) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const insets = useSafeAreaInsets();
  const { height: viewportHeight } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const translateY = useSharedValue(viewportHeight);
  const gestureStartY = useSharedValue(0);
  const drawerHeight = useSharedValue(420);
  const sectionListY = useSharedValue(0);
  const isClosing = useRef(false);
  const hasOpened = useRef(false);

  const enterDuration = reduceMotion ? 0 : 290;
  const exitDuration = reduceMotion ? 0 : 240;
  const dismissThreshold = 0.5;

  function finishClose(sectionId?: string) {
    if (sectionId) onSelect(sectionId);
    else onClose();
  }

  function close(sectionId?: string) {
    if (isClosing.current) return;
    isClosing.current = true;

    translateY.value = withTiming(
      drawerHeight.value + insets.bottom,
      { duration: exitDuration, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) scheduleOnRN(finishClose, sectionId);
      },
    );
  }

  const sectionListGesture = Gesture.Native();
  const sectionListScrollHandler = useAnimatedScrollHandler((event) => {
    sectionListY.value = event.contentOffset.y;
  });

  const drawerPan = Gesture.Pan()
    // A small downward intention is enough to take control, while an upward
    // movement leaves the drawer in place instead of fighting the gesture.
    .activeOffsetY(8)
    .failOffsetY(-12)
    .simultaneousWithExternalGesture(sectionListGesture)
    .onStart(() => {
      gestureStartY.value = translateY.value;
    })
    .onUpdate((event) => {
      // The list keeps priority while it is scrolled. At its top, the same
      // downward gesture naturally takes control of the drawer.
      if (sectionListY.value <= 0) {
        translateY.value = Math.max(0, gestureStartY.value + event.translationY);
      }
    })
    .onEnd(() => {
      const draggedRatio = translateY.value / Math.max(drawerHeight.value, 1);
      const shouldClose = draggedRatio >= dismissThreshold;

      if (shouldClose) {
        translateY.value = withTiming(
          drawerHeight.value + insets.bottom,
          { duration: reduceMotion ? 0 : 210, easing: Easing.out(Easing.cubic) },
          (finished) => {
            if (finished) scheduleOnRN(finishClose);
          },
        );
        return;
      }

      translateY.value = withSpring(0, {
        damping: 24,
        stiffness: 260,
        mass: 0.8,
        overshootClamping: true,
      });
    });

  const backdropStyle = useAnimatedStyle(() => {
    const dragProgress = Math.min(translateY.value / Math.max(drawerHeight.value, 1), 1);
    return {
      opacity: interpolate(dragProgress, [0, 1], [0.48, 0]),
    };
  });

  const drawerStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => close()}>
      <GestureHandlerRootView style={styles.modalRoot} unstable_forceActive>
        <View style={styles.modalBackdrop}>
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, styles.drawerBackdrop, backdropStyle]}
          />
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => close()}
            accessibilityRole="button"
            accessibilityLabel="Fermer le choix de section"
          />
          <GestureDetector gesture={drawerPan}>
            <Animated.View
              accessibilityViewIsModal
              onLayout={(event) => {
                const measuredHeight = event.nativeEvent.layout.height;
                drawerHeight.set(measuredHeight);

                if (!hasOpened.current) {
                  hasOpened.current = true;
                  translateY.set(measuredHeight + insets.bottom);
                  translateY.set(
                    withTiming(0, {
                      duration: enterDuration,
                      easing: Easing.out(Easing.cubic),
                    }),
                  );
                }
              }}
              style={[
                styles.sectionDrawer,
                drawerStyle,
                {
                  backgroundColor: theme.background,
                  paddingBottom: Math.max(insets.bottom, Spacing.three) + Spacing.two,
                },
              ]}>
              <View style={styles.drawerDragArea}>
                <View
                  style={[styles.sheetHandle, { backgroundColor: theme.backgroundSelected }]}
                />
              </View>

              <View style={[styles.drawerContent, isTablet && styles.drawerContentTablet]}>
                <View style={styles.sheetHeading}>
                  <View>
                    <ThemedText style={styles.sheetTitle}>Choisir une section</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      Glissez vers le bas pour fermer.
                    </ThemedText>
                  </View>

                  <Pressable
                    onPress={() => close()}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Fermer"
                    style={[styles.sheetClose, { backgroundColor: theme.backgroundElement }]}>
                    <SymbolView
                      name={{ ios: 'xmark', android: 'close' }}
                      size={18}
                      tintColor={theme.textSecondary}
                    />
                  </Pressable>
                </View>

                <GestureDetector gesture={sectionListGesture}>
                  <Animated.ScrollView
                    style={styles.sectionList}
                    contentContainerStyle={styles.sectionOptions}
                    onScroll={sectionListScrollHandler}
                    scrollEventThrottle={16}
                    nestedScrollEnabled
                    bounces={false}
                    overScrollMode="never"
                    showsVerticalScrollIndicator={sections.length > 5}>
                    {sections.map((section) => {
                      const selected = section.id === selectedId;
                      const count = section.plantations.length;

                      return (
                        <Pressable
                          key={section.id}
                          onPress={() => close(section.id)}
                          accessibilityRole="radio"
                          accessibilityState={{ selected }}
                          style={({ pressed }) => [
                            styles.sectionOption,
                            {
                              backgroundColor: selected
                                ? `${theme.primary}17`
                                : theme.backgroundElement,
                              borderColor: selected ? theme.primary : 'transparent',
                            },
                            pressed && styles.controlPressed,
                          ]}>
                          <View
                            style={[
                              styles.optionIcon,
                              {
                                backgroundColor: selected
                                  ? `${theme.primary}24`
                                  : theme.backgroundSelected,
                              },
                            ]}>
                            <SymbolView
                              name={{ ios: 'mappin.and.ellipse', android: 'location_on' }}
                              size={21}
                              tintColor={selected ? theme.primary : theme.textSecondary}
                            />
                          </View>

                          <View style={styles.sectionCopy}>
                            <ThemedText type="smallBold" numberOfLines={1}>
                              {section.shortName}
                            </ThemedText>
                            <ThemedText type="small" themeColor="textSecondary">
                              {count} plantation{count > 1 ? 's' : ''}
                            </ThemedText>
                          </View>

                          {selected ? (
                            <SymbolView
                              name={{ ios: 'checkmark.circle.fill', android: 'check_circle' }}
                              size={24}
                              tintColor={theme.primary}
                            />
                          ) : (
                            <SymbolView
                              name={{ ios: 'chevron.right', android: 'chevron_right' }}
                              size={18}
                              tintColor={theme.textSecondary}
                            />
                          )}
                        </Pressable>
                      );
                    })}
                  </Animated.ScrollView>
                </GestureDetector>
              </View>
            </Animated.View>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

function SectionSelectionPrompt({ onPress }: { onPress: () => void }) {
  const theme = useTheme();

  return (
    <Animated.View entering={riseIn(80)} style={styles.selectionPromptWrapper}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Sélectionner une section"
        accessibilityHint="Affiche la liste des sections disponibles"
        style={({ pressed }) => [
          styles.selectionPrompt,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: `${theme.primary}33`,
          },
          pressed && styles.controlPressed,
        ]}>
        <View style={[styles.selectionPromptIcon, { backgroundColor: `${theme.primary}1F` }]}>
          <SymbolView
            name={{ ios: 'map.fill', android: 'map' }}
            size={30}
            tintColor={theme.primary}
          />
        </View>

        <View style={styles.selectionPromptCopy}>
          <ThemedText type="smallBold" themeColor="primary" style={styles.controlLabel}>
            PREMIÈRE ÉTAPE
          </ThemedText>
          <ThemedText style={styles.selectionPromptTitle}>Sélectionner une section</ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.selectionPromptText}>
            Choisissez la section à consulter pour afficher sa progression et ses plantations.
          </ThemedText>
        </View>

        <View style={[styles.selectionPromptAction, { backgroundColor: theme.primary }]}>
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right' }}
            size={20}
            tintColor={theme.onPrimary}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
}

function PlantationRow({
  plantation,
  onPress,
}: {
  plantation: Plantation;
  onPress: () => void;
}) {
  const theme = useTheme();
  const isDone = plantation.percent >= 100;
  const statusColor = isDone ? theme.primary : theme.statusLate;
  const dateFin = 'dateFin' in plantation ? plantation.dateFin : undefined;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${plantation.name}. ${isDone ? 'Visite terminée' : 'À visiter'}. ${plantation.percent} pour cent.`}
      accessibilityHint="Ouvre les informations et les actions de cette plantation"
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.rowPressed,
      ]}>
      <View style={[styles.plantationIcon, { backgroundColor: `${statusColor}1F` }]}>
        <SymbolView
          name={{ ios: 'leaf.fill', android: 'eco' }}
          size={19}
          tintColor={statusColor}
        />
      </View>

      <View style={styles.rowBody}>
        <View style={styles.rowHeading}>
          <ThemedText type="smallBold" numberOfLines={2} style={styles.plantationName}>
            {plantation.name.replaceAll('_', ' ')}
          </ThemedText>

          <View style={[styles.statusPill, { backgroundColor: `${statusColor}1F` }]}>
            <SymbolView
              name={
                isDone
                  ? { ios: 'checkmark', android: 'check' }
                  : { ios: 'clock.fill', android: 'schedule' }
              }
              size={11}
              tintColor={statusColor}
            />
            <ThemedText type="smallBold" style={[styles.statusText, { color: statusColor }]}>
              {isDone ? 'Terminée' : 'À visiter'}
            </ThemedText>
          </View>
        </View>

        <View style={styles.metaRow}>
          <SymbolView
            name={
              dateFin
                ? { ios: 'calendar', android: 'calendar_today' }
                : { ios: 'checkmark.seal', android: 'verified' }
            }
            size={13}
            tintColor={theme.textSecondary}
          />
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.metaText}>
            {dateFin ? `Échéance : ${dateFin}` : 'Visite enregistrée'}
          </ThemedText>
        </View>

        <View style={styles.progressRow}>
          <View style={styles.progressTrack}>
            <LinearProgressBar
              progress={plantation.percent}
              color={statusColor}
              trackColor={theme.backgroundSelected}
              height={4}
            />
          </View>
          <ThemedText type="smallBold" style={[styles.rowPercent, { color: statusColor }]}>
            {plantation.percent}%
          </ThemedText>
        </View>
      </View>

      <SymbolView
        name={{ ios: 'chevron.right', android: 'chevron_right' }}
        size={17}
        tintColor={theme.textSecondary}
      />
    </Pressable>
  );
}

function EmptyResult({ query, status }: { query: string; status: VisitStatusTab }) {
  const theme = useTheme();
  const hasQuery = query.trim().length > 0;
  const title = hasQuery
    ? 'Aucune plantation trouvée'
    : status === 'pending'
      ? 'Aucune plantation à visiter'
      : 'Aucune visite terminée';
  const description = hasQuery
    ? `Aucun résultat ne correspond à « ${query.trim()} » dans cet onglet.`
    : status === 'pending'
      ? 'Toutes les plantations de cette section ont été visitées.'
      : "Aucune plantation de cette section n'a encore été visitée.";

  return (
    <View style={[styles.empty, { backgroundColor: theme.backgroundElement }]}>
      <View style={[styles.emptyIcon, { backgroundColor: `${theme.primary}1F` }]}>
        <SymbolView
          name={{ ios: 'magnifyingglass', android: 'search_off' }}
          size={28}
          tintColor={theme.primary}
        />
      </View>
      <ThemedText type="smallBold">{title}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
        {description}
      </ThemedText>
    </View>
  );
}

export default function PlantationVisitsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const isTablet = useIsTablet();
  const [query, setQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState<string>();
  const [activeStatus, setActiveStatus] = useState<VisitStatusTab>('pending');
  const [isSectionPickerOpen, setIsSectionPickerOpen] = useState(false);

  const activeSection = SECTIONS.find((section) => section.id === activeSectionId);
  const plantations = activeSection?.plantations ?? [];
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = plantations.filter((plantation) =>
    plantation.name.toLowerCase().includes(normalizedQuery),
  );
  const completedCount = plantations.filter((plantation) => plantation.percent >= 100).length;
  const pendingCount = plantations.length - completedCount;
  const visiblePlantations = filtered.filter((plantation) =>
    activeStatus === 'done' ? plantation.percent >= 100 : plantation.percent < 100,
  );

  function handleSelectSection(sectionId: string) {
    setActiveSectionId(sectionId);
    setQuery('');
    setActiveStatus('pending');
    setIsSectionPickerOpen(false);
  }

  function handleOpenPlantation(plantation: Plantation) {
    if (!isAgentWithinPlantation(plantation.id)) {
      toast.error('Vous êtes hors de la plantation', {
        description: 'Vous devez être présent dans la zone géolocalisée de cette plantation pour ouvrir la visite.',
      });
      return;
    }

    if (!activeSection) return;

    router.push({
      pathname: '/activities/plantation/visits/[plantation]',
      params: {
        plantation: plantation.id,
        section: activeSection.id,
      },
    });
  }

  return (
    <ThemedView style={styles.root}>
      <AppHeader />

      {/* One scroll for the whole page. Only the list used to scroll, under a
          fixed stack of summary, controls and tabs that is taller than a phone
          leaves room for, so the stack was squeezed and its pieces overlapped.
          The tabs (child index 2) pin to the top once scrolled to. */}
      <ScrollView
        style={styles.root}
        contentContainerStyle={[styles.content, { paddingBottom: BottomTabInset + Spacing.four }]}
        stickyHeaderIndices={activeSection ? [2] : undefined}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <PlantationBanner
          eyebrow="ACTIVITÉS"
          title="Visite de plantation"
          hint={
            activeSection
              ? `${plantations.length} plantation${plantations.length > 1 ? 's' : ''} · ${activeSection.shortName}`
              : 'Sélectionnez une section pour afficher les plantations'
          }
          onBack={() => router.back()}
          scene="releve"
        />

        {activeSection ? (
          <View style={[styles.body, isTablet && styles.bodyTablet]}>
            <Animated.View entering={riseIn(80)}>
              <VisitSummary completed={completedCount} total={plantations.length} />
            </Animated.View>

            <Animated.View entering={riseIn(140)}>
              <SectionScopeControls
                section={activeSection}
                query={query}
                onChangeQuery={setQuery}
                onOpenSections={() => setIsSectionPickerOpen(true)}
              />
            </Animated.View>
          </View>
        ) : (
          <View style={[styles.body, styles.promptBody, isTablet && styles.bodyTablet]}>
            <SectionSelectionPrompt onPress={() => setIsSectionPickerOpen(true)} />
          </View>
        )}

        {activeSection && (
          // Opaque so the list slides under it rather than showing through.
          <View style={[styles.tabsBar, { backgroundColor: theme.background }]}>
            <View style={[styles.body, isTablet && styles.bodyTablet]}>
              <VisitStatusTabs
                value={activeStatus}
                pendingCount={pendingCount}
                doneCount={completedCount}
                onChange={setActiveStatus}
              />
            </View>
          </View>
        )}

        {activeSection && (
          <View style={[styles.body, isTablet && styles.bodyTablet]}>
            {visiblePlantations.length > 0 ? (
              <View style={styles.list}>
                {visiblePlantations.map((plantation) => (
                  <PlantationRow
                    key={plantation.id}
                    plantation={plantation}
                    onPress={() => handleOpenPlantation(plantation)}
                  />
                ))}
              </View>
            ) : (
              <Animated.View entering={riseIn(240)}>
                <EmptyResult query={query} status={activeStatus} />
              </Animated.View>
            )}
          </View>
        )}
      </ScrollView>

      {isSectionPickerOpen && (
        <SectionDrawer
          sections={SECTIONS}
          selectedId={activeSection?.id}
          onSelect={handleSelectSection}
          onClose={() => setIsSectionPickerOpen(false)}
        />
      )}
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
  body: {
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.four,
    paddingHorizontal: Spacing.four,
  },
  bodyTablet: {
    maxWidth: 880,
  },
  promptBody: {
    flex: 1,
  },
  tabsBar: {
    // Breathing room above the strip once it is pinned under the header.
    paddingTop: Spacing.two,
  },
  selectionPromptWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  selectionPrompt: {
    minHeight: 176,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1.5,
    borderRadius: 28,
    padding: Spacing.four,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  selectionPromptIcon: {
    width: 60,
    height: 60,
    flexShrink: 0,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectionPromptCopy: {
    flex: 1,
    minWidth: 0,
    gap: Spacing.one,
  },
  selectionPromptTitle: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '800',
  },
  selectionPromptText: {
    lineHeight: 19,
  },
  selectionPromptAction: {
    width: 40,
    height: 40,
    flexShrink: 0,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summary: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  summaryContent: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCopy: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 17,
    lineHeight: 24,
  },
  summaryPercent: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
  },
  summaryStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  summaryStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  summaryDivider: {
    width: 1,
    height: 18,
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.half,
  },
  scopeControls: {
    gap: Spacing.three,
  },
  scopeControlsTablet: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  scopeControl: {
    flex: 1,
    gap: Spacing.two,
  },
  controlLabel: {
    paddingLeft: Spacing.one,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.2,
  },
  sectionSelector: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: 20,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  controlPressed: {
    opacity: 0.72,
  },
  controlIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCopy: {
    flex: 1,
    minWidth: 0,
  },
  sectionName: {
    fontSize: 16,
    lineHeight: 22,
  },
  selectorAffordance: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchField: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 20,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.three,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
  },
  modalRoot: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  drawerBackdrop: {
    backgroundColor: '#000000',
  },
  sectionDrawer: {
    width: '100%',
    minHeight: 420,
    maxHeight: '76%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  drawerContent: {
    width: '100%',
    flexShrink: 1,
  },
  drawerContentTablet: {
    maxWidth: 720,
    alignSelf: 'center',
  },
  drawerDragArea: {
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
  },
  sheetHeading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  sheetTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
  },
  sheetClose: {
    width: 40,
    height: 40,
    marginLeft: 'auto',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionOptions: {
    gap: Spacing.two,
    paddingBottom: Spacing.one,
  },
  sectionList: {
    flexShrink: 1,
  },
  sectionOption: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    gap: 6,
  },
  row: {
    minHeight: 102,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    overflow: 'hidden',
    paddingVertical: 12,
    paddingHorizontal: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  rowPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.995 }],
  },
  plantationIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    gap: 6,
  },
  rowHeading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  plantationName: {
    flex: 1,
    fontSize: 14,
    lineHeight: 19,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: 10,
    lineHeight: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  metaText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  progressTrack: {
    flex: 1,
  },
  rowPercent: {
    minWidth: 34,
    textAlign: 'right',
    fontSize: 11,
    lineHeight: 16,
  },
  empty: {
    alignItems: 'center',
    borderRadius: 24,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    gap: Spacing.two,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  emptyText: {
    maxWidth: 320,
    textAlign: 'center',
  },
});
