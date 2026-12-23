import { Image, type ImageSource } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useId } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';
import { riseIn } from '@/lib/motion';

import { PlantationScene } from './plantation-scene';
import { ReleveScene } from './releve-scene';
import { SCENE_RATIO } from './scene-backdrop';
import { ThemedText } from './themed-text';

/** Ceiling on the illustration so it stays a banner and never takes the screen
 *  — past this the list would start below the fold on a short phone. */
const MAX_HEIGHT = 236;
const MAX_HEIGHT_TABLET = 320;
/**
 * The banner grows into the height the cards below cannot use, up to this share
 * of the viewport. Capped low because the scene is drawn to its own ratio and
 * fills its box by cropping the sides: past roughly a third of a portrait
 * screen, the two framing trunks start leaving the frame.
 */
const GROWTH = 0.36;
/** Rounds the banner off against the list rather than cutting straight across,
 *  matching the sheet radius used on the login screen. */
const RADIUS = 28;

const BACK_SIZE = 40;
/** Brand ink at ~45%. The button has to sit legibly on both the pale sky at the
 *  top of the scene and the dark canopy band, so it brings its own ground. */
const BACK_SCRIM = '73';

/**
 * Vertical anchor of an illustration cropped into the banner. The banner is far
 * wider than the square artwork, so only a band of it shows; held above centre
 * so the band keeps the faces and the tapping cut rather than the ground.
 */
const IMAGE_POSITION = '30%';
/** Darkens a white-ground illustration in dark mode, so the banner does not
 *  glare out of an otherwise black page. */
const IMAGE_DARK_DIM = 0.28;

/**
 * Which illustration the banner wears. `plantation` is the general scene —
 * planters in the grove — and suits an index covering several modules;
 * `releve` narrows to one agent recording a tapped tree, for the page whose
 * whole subject is the survey.
 */
export type BannerScene = 'plantation' | 'releve';

type PlantationBannerProps = {
  /** Kicker above the title — the section this screen sits under. */
  eyebrow: string;
  title: string;
  hint?: string;
  /**
   * Renders a back control over the illustration, for a screen pushed on top of
   * the tabs. It is placed against the banner's own top edge, which holds as
   * long as the banner sits under the app header — if one ever runs to the top
   * of the screen, this needs the safe-area inset back.
   */
  onBack?: () => void;
  scene?: BannerScene;
  /** Artwork shown instead of the drawn `scene`, cropped to fill the banner. */
  image?: ImageSource;
};

/**
 * A raster illustration in place of the drawn scene. The drawn scenes carry
 * their own caption scrim; artwork does not, and this one is mostly white, so
 * the scrim is laid over it here — deeper than the scenes', since there is no
 * dark ground under the title to start from.
 */
function BannerImage({ source }: { source: ImageSource }) {
  const theme = useTheme();
  const scheme = useColorScheme();
  const scrimId = `banner-scrim-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Image
        source={source}
        contentFit="cover"
        contentPosition={{ top: IMAGE_POSITION }}
        accessible={false}
        style={StyleSheet.absoluteFill}
      />
      {scheme === 'dark' && (
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: IMAGE_DARK_DIM }]}
        />
      )}
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id={scrimId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.3" stopColor={theme.brandInk} stopOpacity={0} />
            <Stop offset="0.65" stopColor={theme.brandInk} stopOpacity={0.55} />
            <Stop offset="1" stopColor={theme.brandInk} stopOpacity={0.88} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${scrimId})`} />
      </Svg>
    </View>
  );
}

/**
 * The illustrated page banner: the plantation scene, a caption laid over its
 * scrim, and optionally a way back.
 *
 * Height is expressed as a floor and a ceiling rather than a fixed value, so
 * the banner and the list under it split whatever the viewport leaves over —
 * which is what keeps a short list from opening a hole in the page.
 */
export function PlantationBanner({
  eyebrow,
  title,
  hint,
  onBack,
  scene = 'plantation',
  image,
}: PlantationBannerProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const { width, height } = useWindowDimensions();

  const sceneHeight = Math.min(
    width / SCENE_RATIO,
    isTablet ? MAX_HEIGHT_TABLET : MAX_HEIGHT,
  );
  const maxHeight = Math.round(height * GROWTH);

  return (
    <Animated.View
      entering={riseIn()}
      style={[
        styles.banner,
        {
          // The floor is clamped by the ceiling: on a short viewport the
          // ceiling lands below the scene's own height, and a floor above it
          // would win and push the list off the screen.
          minHeight: Math.min(sceneHeight, maxHeight),
          maxHeight,
        },
      ]}>
      {image ? (
        <BannerImage source={image} />
      ) : scene === 'releve' ? (
        <ReleveScene style={StyleSheet.absoluteFill} />
      ) : (
        <PlantationScene style={StyleSheet.absoluteFill} />
      )}

      {onBack && (
        <Pressable
          onPress={onBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Retour"
          style={({ pressed }) => [
            styles.back,
            {
              backgroundColor: `${theme.brandInk}${BACK_SCRIM}`,
              opacity: pressed ? 0.7 : 1,
            },
          ]}>
          <SymbolView
            name={{ ios: 'chevron.left', android: 'arrow_back' }}
            size={20}
            tintColor={theme.onBrandSurface}
          />
        </Pressable>
      )}

      <View style={styles.caption} pointerEvents="none">
        <ThemedText type="small" style={[styles.eyebrow, { color: theme.onBrandSurface }]}>
          {eyebrow}
        </ThemedText>
        <ThemedText
          numberOfLines={2}
          style={[styles.title, isTablet && styles.titleTablet, { color: theme.onBrandSurface }]}>
          {title}
        </ThemedText>
        {hint && (
          <ThemedText type="small" style={[styles.hint, { color: theme.onBrandSurface }]}>
            {hint}
          </ThemedText>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    // Full-bleed: the banner runs edge to edge, and only the list below carries
    // page padding.
    flexGrow: 1,
    borderBottomLeftRadius: RADIUS,
    borderBottomRightRadius: RADIUS,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  back: {
    position: 'absolute',
    top: Spacing.three,
    left: Spacing.four,
    width: BACK_SIZE,
    height: BACK_SIZE,
    borderRadius: BACK_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    padding: Spacing.four,
    gap: Spacing.half,
  },
  eyebrow: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 1.4,
    opacity: 0.85,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
  },
  titleTablet: {
    fontSize: 38,
    lineHeight: 44,
  },
  hint: {
    opacity: 0.9,
  },
});
