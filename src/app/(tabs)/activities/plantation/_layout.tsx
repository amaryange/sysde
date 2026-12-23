import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/context/auth-context';
import { canAccessPlantation, hasPlantationAccess, plantationActivityForRoute } from '@/lib/plantation-permissions';

/** Deep links and pushes from another tab with `withAnchor` load this screen
 *  under the target, so its back button has somewhere to go. */
export const unstable_settings = { anchor: 'index' };

export default function PlantationLayout() {
  const { user } = useAuth();
  if (!hasPlantationAccess(user?.role)) return <Redirect href="/activities" />;

  return (
    <Stack
      screenOptions={{ headerShown: false }}
      screenLayout={({ route, children }) => {
        if (route.name === 'index') return <>{children}</>;
        const activity = plantationActivityForRoute(route.name);
        if (!activity || !canAccessPlantation(user?.role, activity)) {
          return <Redirect href="/activities/plantation" />;
        }
        return <>{children}</>;
      }}
    />
  );
}
