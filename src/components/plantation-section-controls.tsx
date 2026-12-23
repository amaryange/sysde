import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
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

import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

export type PlantationSectionOption = {
  id: string;
  shortName: string;
  itemCount: number;
};

type ScopeControlsProps = {
  section: PlantationSectionOption;
  query: string;
  onChangeQuery: (value: string) => void;
  onOpenSections: () => void;
};

export function PlantationSectionControls({
  section,
  query,
  onChangeQuery,
  onOpenSections,
}: ScopeControlsProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const [isSearchFocused, setIsSearchFocused] = useState(false);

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
              {section.itemCount} plantation{section.itemCount > 1 ? 's' : ''} disponible
              {section.itemCount > 1 ? 's' : ''}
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

type SectionDrawerProps = {
  sections: readonly PlantationSectionOption[];
  selectedId: string;
  onSelect: (sectionId: string) => void;
  onClose: () => void;
  title?: string;
  itemName?: string;
  optionIcon?: SymbolViewProps['name'];
  closeAccessibilityLabel?: string;
};

export function PlantationSectionDrawer({
  sections,
  selectedId,
  onSelect,
  onClose,
  title = 'Choisir une section',
  itemName = 'plantation',
  optionIcon = { ios: 'mappin.and.ellipse', android: 'location_on' },
  closeAccessibilityLabel = 'Fermer le choix de section',
}: SectionDrawerProps) {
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
    .activeOffsetY(8)
    .failOffsetY(-12)
    .simultaneousWithExternalGesture(sectionListGesture)
    .onStart(() => {
      gestureStartY.value = translateY.value;
    })
    .onUpdate((event) => {
      if (sectionListY.value <= 0) {
        translateY.value = Math.max(0, gestureStartY.value + event.translationY);
      }
    })
    .onEnd(() => {
      const draggedRatio = translateY.value / Math.max(drawerHeight.value, 1);

      if (draggedRatio >= dismissThreshold) {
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
    return { opacity: interpolate(dragProgress, [0, 1], [0.48, 0]) };
  });
  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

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
            accessibilityLabel={closeAccessibilityLabel}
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
                    <ThemedText style={styles.sheetTitle}>{title}</ThemedText>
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
                              name={optionIcon}
                              size={21}
                              tintColor={selected ? theme.primary : theme.textSecondary}
                            />
                          </View>
                          <View style={styles.sectionCopy}>
                            <ThemedText type="smallBold" numberOfLines={1}>
                              {section.shortName}
                            </ThemedText>
                            <ThemedText type="small" themeColor="textSecondary">
                              {section.itemCount} {itemName}{section.itemCount > 1 ? 's' : ''}
                            </ThemedText>
                          </View>
                          <SymbolView
                            name={
                              selected
                                ? { ios: 'checkmark.circle.fill', android: 'check_circle' }
                                : { ios: 'chevron.right', android: 'chevron_right' }
                            }
                            size={selected ? 24 : 18}
                            tintColor={selected ? theme.primary : theme.textSecondary}
                          />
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

const styles = StyleSheet.create({
  scopeControls: { gap: Spacing.three },
  scopeControlsTablet: { flexDirection: 'row', alignItems: 'flex-start' },
  scopeControl: { flex: 1, gap: Spacing.two },
  controlLabel: { paddingLeft: Spacing.one, fontSize: 11, lineHeight: 16, letterSpacing: 1.2 },
  sectionSelector: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: 20,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  controlPressed: { opacity: 0.72 },
  controlIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCopy: { flex: 1, minWidth: 0 },
  sectionName: { fontSize: 16, lineHeight: 22 },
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
  searchInput: { flex: 1, minWidth: 0, fontSize: 15 },
  modalRoot: { flex: 1 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end' },
  drawerBackdrop: { backgroundColor: '#000000' },
  sectionDrawer: {
    width: '100%',
    minHeight: 420,
    maxHeight: '76%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  drawerContent: { width: '100%', flexShrink: 1 },
  drawerContentTablet: { maxWidth: 720, alignSelf: 'center' },
  drawerDragArea: { height: 36, alignItems: 'center', justifyContent: 'center' },
  sheetHandle: { width: 44, height: 5, borderRadius: 3 },
  sheetHeading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  sheetTitle: { fontSize: 24, lineHeight: 30, fontWeight: '800' },
  sheetClose: {
    width: 40,
    height: 40,
    marginLeft: 'auto',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionList: { flexShrink: 1 },
  sectionOptions: { gap: Spacing.two, paddingBottom: Spacing.one },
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
});
