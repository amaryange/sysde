import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';

/**
 * The band under the status bar, and nothing else: it holds the screen's content
 * clear of the system clock and gives the status icons a ground to sit on.
 *
 * Painted with the illustration's canopy rather than `primary`, so where a
 * banner follows, the band and the top of the scene are one continuous green
 * instead of two meeting at a seam.
 */
export function AppHeader() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return <View style={{ height: insets.top, backgroundColor: theme.canopy }} />;
}
