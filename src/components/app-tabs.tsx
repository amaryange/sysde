import { NativeTabs } from 'expo-router/native-tabs';
import { Platform, useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';

/**
 * Label size, a step above the platform default of 12.
 *
 * This is the only size lever a native tab bar exposes — neither UITabBar nor
 * the Material bottom bar lets the icon be resized — but on Android the bar
 * measures its own height from the label, so raising it grows the whole bar.
 * Tablets take another step: the bar is the same size there and much further
 * from the eye.
 */
const LABEL_SIZE = 14;
const LABEL_SIZE_TABLET = 16;

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const isTablet = useIsTablet();

  const labelSize = isTablet ? LABEL_SIZE_TABLET : LABEL_SIZE;

  // Where the selected icon sits differs by platform, so its colour has to as
  // well. On Android it is drawn on the green indicator, where the brand ink
  // reads at 5.3:1 and white would reach only 2.8:1 — under the 3:1 floor for
  // non-text. iOS draws no indicator, so there the icon sits on the bar itself
  // and takes `primary`; brand ink on a black bar would be invisible.
  const selectedIconColor = Platform.select({
    android: colors.brandInk,
    default: colors.primary,
  });

  return (
    <NativeTabs
      backgroundColor={colors.background}
      // Android only: the pill drawn behind the selected icon.
      indicatorColor={colors.brandSurface}
      iconColor={colors.textSecondary}
      rippleColor={`${colors.brandSurface}33`}
      labelStyle={{
        // The label sits below the indicator, not inside it, so both states are
        // coloured against the bar background rather than against the green.
        default: { fontSize: labelSize, fontWeight: '600', color: colors.textSecondary },
        selected: { fontSize: labelSize, fontWeight: '700', color: colors.primary },
      }}>
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Label>Accueil</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" selectedColor={selectedIconColor} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="activities">
        <NativeTabs.Trigger.Label>Activités</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="square.grid.2x2.fill"
          md="grid_view"
          selectedColor={selectedIconColor}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="map">
        <NativeTabs.Trigger.Label>Carte</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="map.fill" md="map" selectedColor={selectedIconColor} />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Paramètre</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="gearshape.fill"
          md="settings"
          selectedColor={selectedIconColor}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
