import { useWindowDimensions } from 'react-native';

import { TabletBreakpoint } from '@/constants/theme';

/**
 * Whether the viewport is tablet-sized. Controls and type step up there: the
 * extra room is better spent on larger touch targets than on white space.
 */
export function useIsTablet() {
  const { width } = useWindowDimensions();

  return width >= TabletBreakpoint;
}
