import { Stack } from 'expo-router';

/** Deep links and pushes from another tab with `withAnchor` load this screen
 *  under the target, so its back button has somewhere to go. */
export const unstable_settings = { anchor: 'index' };

export default function ActivitiesLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
