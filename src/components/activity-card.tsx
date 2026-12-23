import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

import { ActivityIcon, type ActivityIconName } from './activity-icon';
import { ThemedText } from './themed-text';

/**
 * The accent palette, `[light, dark]`.
 *
 * Colour is what lets an agent find the right card without reading it, and a
 * page of identical slabs gives the eye nothing to aim at. The set is pulled
 * from the field rather than from a swatch generator — latex-cup amber, the
 * brand green, laterite soil, the blue of a technical meeting.
 *
 * Each is used for the icon and the watermark, never for body text:
 * the amber sits near 4:1 on the card surface, which is fine for a 40-point
 * glyph and not for a 13-point line.
 */
export type ActivityAccent = 'amber' | 'green' | 'laterite' | 'blue';

const ACCENTS: Record<ActivityAccent, readonly [string, string]> = {
  amber: ['#B77A0F', '#E3B24A'],
  green: ['#146C43', '#3DBA79'],
  laterite: ['#B4562F', '#E08A5F'],
  blue: ['#2F5D8C', '#7FA3DA'],
};

/**
 * What each module wears by default. A screen can override it — the plantation
 * menu holds both of its entries to one green — which is why the accent is
 * named separately from the icon rather than derived from it: the same module
 * keeps its laterite on the activities grid, where it has three other colours
 * to stand apart from.
 */
const DEFAULT_ACCENT: Record<ActivityIconName, ActivityAccent> = {
  programme: 'amber',
  formation: 'green',
  plantation: 'laterite',
  intervention: 'laterite',
  conformite: 'laterite',
  verger: 'green',
  rencontre: 'blue',
};

const TILE = { row: 64, rowTablet: 76, rowLarge: 104, tile: 88 } as const;
/** Oversized copy of the icon bled off the card's corner. It is what gives the
 *  card something to fill its height with once it is stretched — held faint,
 *  and mostly outside the frame, so it stays texture and never becomes a second
 *  icon competing with the real one. */
const WATERMARK = { row: 148, rowTablet: 180, rowLarge: 250, tile: 210 } as const;
const WATERMARK_OPACITY = 0.055;
/** Accent laid over the card surface. Two steps: enough to tie the row to its
 *  colour, far too little to move the text contrast. */
const SURFACE_TINT = { light: '0F', dark: '1A' };

/**
 * Card height from which a row steps up to `rowLarge`.
 *
 * Rows are sized from the outside, so this cannot be read off the viewport: the
 * same tablet gives the two-entry plantation menu cards of nearly 190 points
 * and the four-module activities index rows of barely 100. Measuring the card
 * is the only thing that tells the two apart.
 *
 * Held comfortably above the large step's own content height — a 104-point icon
 * over 48 points of padding, so 152 — which is what stops a step-up from
 * overflowing the card that triggered it and oscillating.
 */
const ROW_LARGE_MIN_HEIGHT = 168;

const PRESS_SCALE = 0.975;
const SPRING = { damping: 18, stiffness: 260 };

/**
 * `row` is the compact list item. `tile` is the portrait-tablet form: the same
 * parts stacked, icon over label, which is how a 300-point-tall card gets
 * filled instead of leaving a row of text adrift in the middle of it.
 */
export type ActivityCardOrientation = 'row' | 'tile';

type ActivityCardProps = {
  icon: ActivityIconName;
  title: string;
  subtitle?: string;
  onPress: (event: GestureResponderEvent) => void;
  /** Overrides the module's default colour. */
  accent?: ActivityAccent;
  orientation?: ActivityCardOrientation;
  style?: StyleProp<ViewStyle>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * One activity in the list.
 *
 * Sized from the outside — the screen decides how much height each row gets —
 * and centred internally, so the same row works compact on a phone and stepped
 * up on a tablet.
 */
export function ActivityCard({
  icon,
  title,
  subtitle,
  onPress,
  accent: accentName,
  orientation = 'row',
  style,
}: ActivityCardProps) {
  const theme = useTheme();
  const scheme = useColorScheme();
  const isTablet = useIsTablet();

  // Zero until the first layout, so the card paints at its viewport-derived
  // step and only grows if it turns out to have been given the room.
  const [rowHeight, setRowHeight] = useState(0);

  const isTile = orientation === 'tile';
  const isDark = scheme === 'dark';
  const accent = ACCENTS[accentName ?? DEFAULT_ACCENT[icon]][isDark ? 1 : 0];
  const isLargeRow = !isTile && rowHeight >= ROW_LARGE_MIN_HEIGHT;
  const step = isTile ? 'tile' : isLargeRow ? 'rowLarge' : isTablet ? 'rowTablet' : 'row';
  const tile = TILE[step];
  const watermark = WATERMARK[step];

  // Springs on press rather than an opacity flash: the card is large enough
  // that a dip in scale is the only feedback that reads as touching the thing
  // itself. Reanimated drops this to its final value under reduce-motion.
  const pressed = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * (1 - PRESS_SCALE) }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        pressed.value = withSpring(1, SPRING);
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, SPRING);
      }}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      // The shadow lives out here: `overflow: hidden` on the surface below is
      // what clips the watermark to the corner radius, and it
      // would clip the shadow with them.
      onLayout={(event) => setRowHeight(event.nativeEvent.layout.height)}
      style={[styles.card, style, animatedStyle]}>
      <View
        style={[
          styles.surface,
          isTablet && !isTile && styles.surfaceTablet,
          isTile && styles.surfaceTile,
          { backgroundColor: theme.backgroundElement },
        ]}>
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: `${accent}${SURFACE_TINT[isDark ? 'dark' : 'light']}` },
          ]}
        />

        <View
          style={[styles.watermark, { right: -watermark * 0.38, bottom: -watermark * 0.5 }]}
          pointerEvents="none">
          <ActivityIcon name={icon} size={watermark} color={accent} />
        </View>

        <View
          style={[
            styles.iconTile,
            {
              width: tile,
              height: tile,
              borderRadius: tile / 3,
              backgroundColor: `${accent}29`,
            },
          ]}>
          <ActivityIcon name={icon} size={tile * 0.58} color={accent} />
        </View>

        <View style={[styles.textBlock, isTile ? styles.textBlockTile : styles.textBlockRow]}>
          <ThemedText
            type="smallBold"
            numberOfLines={2}
            style={[
              styles.title,
              isTablet && styles.titleTablet,
              isLargeRow && styles.titleLarge,
              isTile && styles.titleTile,
            ]}>
            {title}
          </ThemedText>
          {subtitle && (
            <ThemedText
              type="small"
              themeColor="textSecondary"
              numberOfLines={2}
              style={[
                styles.subtitle,
                isTablet && styles.subtitleTablet,
                isLargeRow && styles.subtitleLarge,
                isTile && styles.subtitleTile,
              ]}>
              {subtitle}
            </ThemedText>
          )}
        </View>

        <View
          style={[
            styles.chevron,
            isTablet && !isTile && styles.chevronTablet,
            isLargeRow && styles.chevronLarge,
            isTile && styles.chevronTile,
            { backgroundColor: `${accent}29` },
          ]}>
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right' }}
            size={isLargeRow ? 22 : isTile || isTablet ? 18 : 16}
            tintColor={accent}
          />
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  surface: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: 24,
    overflow: 'hidden',
    paddingRight: Spacing.three,
    paddingLeft: Spacing.three,
    paddingVertical: Spacing.three,
  },
  surfaceTablet: {
    // Horizontal only. A taller vertical padding pushes the row's natural
    // height past what four of them can fit in a small tablet's viewport, and
    // the page starts scrolling for the sake of 16 points of air.
    gap: Spacing.four,
    paddingRight: Spacing.four,
    paddingLeft: Spacing.four,
  },
  surfaceTile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    // Centred as one block, not spread to the edges: pinning the icon to the
    // top and the label to the foot of a 300-point card leaves a hole through
    // the middle of it. The height around the block is the margin instead.
    justifyContent: 'center',
    gap: Spacing.four,
    paddingRight: Spacing.four,
    paddingLeft: Spacing.four,
    paddingVertical: Spacing.four,
  },
  watermark: {
    position: 'absolute',
    opacity: WATERMARK_OPACITY,
  },
  iconTile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    gap: 3,
  },
  // `flex: 1` belongs to the row layout alone. It carries `flexBasis: 0`, and
  // in the column layout that basis is a *height* of zero — the block collapses
  // and the clipped surface swallows both lines.
  textBlockRow: {
    flex: 1,
  },
  textBlockTile: {
    alignSelf: 'stretch',
    // Keeps a two-line subtitle clear of the corner chevron, which is out of
    // the flow and so cannot push it.
    paddingRight: 52,
  },
  title: {
    fontSize: 18,
    lineHeight: 23,
  },
  titleTablet: {
    fontSize: 20,
    lineHeight: 26,
  },
  titleLarge: {
    fontSize: 25,
    lineHeight: 31,
  },
  titleTile: {
    fontSize: 22,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 19,
  },
  subtitleTablet: {
    fontSize: 15,
    lineHeight: 21,
  },
  subtitleLarge: {
    fontSize: 17,
    lineHeight: 23,
  },
  subtitleTile: {
    fontSize: 15,
    lineHeight: 21,
  },
  chevron: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronTablet: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  chevronLarge: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  chevronTile: {
    // Out of the flow and into the corner: in the column layout it would
    // otherwise sit under the label as a third stacked element.
    position: 'absolute',
    right: Spacing.four,
    bottom: Spacing.four,
    width: 40,
    height: 40,
    borderRadius: 20,
  },
});
