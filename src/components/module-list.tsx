import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { riseIn } from '@/lib/motion';

import { ActivityCard, type ActivityAccent } from './activity-card';
import { type ActivityIconName } from './activity-icon';

const STAGGER = 70;

/** Card height bounds. The floor keeps the tap target comfortable on a short
 *  screen; the ceiling is where a row stops looking designed and starts looking
 *  stretched. */
const MIN_HEIGHT = 96;
const MAX_HEIGHT = 132;
const MAX_HEIGHT_TABLET = 200;
const MAX_HEIGHT_TILE = 360;
/**
 * Viewport height from which a `grid` list switches to two columns of stacked
 * tiles.
 *
 * A portrait tablet leaves around a thousand points under the banner, and rows
 * capped at 200 cannot honestly absorb that. Landscape and phones stay on rows:
 * there, height is the scarce dimension.
 */
const TILE_MIN_VIEWPORT = 820;

/**
 * `list` is one column of rows at every size. `grid` is the same cards, laid
 * two-up as tiles once the viewport is a portrait tablet — the arrangement a
 * four-module index wants, where a menu of two entries does not.
 */
export type ModuleListVariant = 'list' | 'grid';

export type ModuleListItem = {
  key: string;
  icon: ActivityIconName;
  title: string;
  subtitle?: string;
  /** Overrides the module's default colour, for a screen that wants one hue. */
  accent?: ActivityAccent;
  onPress: () => void;
};

/**
 * The list of module cards, stretched into the height its screen leaves it.
 *
 * Shared between the activities index and the plantation menu so the flex
 * arrangement — which is subtle, and was got wrong twice — has one definition.
 */
export function ModuleList({
  items,
  variant = 'list',
}: {
  items: readonly ModuleListItem[];
  variant?: ModuleListVariant;
}) {
  const isTablet = useIsTablet();
  const { height } = useWindowDimensions();

  const isTileGrid = variant === 'grid' && isTablet && height >= TILE_MIN_VIEWPORT;

  return (
    <View
      style={[
        styles.list,
        isTablet && styles.listTablet,
        isTileGrid && styles.listGrid,
      ]}>
      {items.map((item, index) => (
        <Animated.View
          key={item.key}
          entering={riseIn(90 + index * STAGGER)}
          style={[
            styles.slot,
            isTablet && styles.slotTablet,
            isTileGrid && styles.slotTile,
          ]}>
          <ActivityCard
            icon={item.icon}
            title={item.title}
            subtitle={item.subtitle}
            accent={item.accent}
            orientation={isTileGrid ? 'tile' : 'row'}
            onPress={item.onPress}
            style={styles.card}
          />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flexGrow: 1,
    // The cards grow into the leftover first; whatever they refuse past
    // `maxHeight` stays below them. Top-aligned, so the first card always sits
    // right under the banner instead of floating mid-screen on a short menu.
    // Never `space-between`, which puts the whole surplus between two cards and
    // opens a hole.
    justifyContent: 'flex-start',
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  listTablet: {
    // Caps the measure, so a row on a wide tablet does not stretch its title
    // away from its chevron.
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
  },
  listGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    // `stretch`, never `space-between`: with two rows of tiles capped by
    // `maxHeight`, space-between banks the whole leftover height of a tablet
    // screen into the gap between them. The rows take what they can, and the
    // banner above absorbs the rest.
    alignContent: 'stretch',
  },
  slot: {
    // Cards share the leftover height, but only up to a point. `flexShrink: 0`
    // keeps `minHeight` meaningful — without it they would be compressed to fit
    // instead of the page scrolling.
    flexGrow: 1,
    flexShrink: 0,
    minHeight: MIN_HEIGHT,
    maxHeight: MAX_HEIGHT,
  },
  slotTablet: {
    maxHeight: MAX_HEIGHT_TABLET,
  },
  slotTile: {
    // Two per row, left to grow into the gap.
    flexBasis: '46%',
    maxHeight: MAX_HEIGHT_TILE,
  },
  card: {
    flex: 1,
  },
});
