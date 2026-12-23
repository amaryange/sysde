import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/context/auth-context';
import { TRAINING_SESSIONS } from '@/data/training';
import { canAccessTraining, hasTrainingAccess, trainingActivityForRoute } from '@/lib/training-permissions';

/** Deep links and pushes from another tab with `withAnchor` load this screen
 *  under the target, so its back button has somewhere to go. */
export const unstable_settings = { anchor: 'index' };

/** Covers every formation screen, including deep links and shared recycling pages. */
export default function FormationLayout() {
  const { user } = useAuth();
  if (!hasTrainingAccess(user?.role)) return <Redirect href="/activities" />;

  return (
    <Stack
      screenOptions={{ headerShown: false }}
      screenLayout={({ route, children }) => {
        if (route.name === 'index') return <>{children}</>;
        const activity = trainingActivityForRoute(route.name, route.params, TRAINING_SESSIONS);
        if (!activity || !canAccessTraining(user?.role, activity)) {
          return <Redirect href="/activities/formation" />;
        }
        return <>{children}</>;
      }}
    />
  );
}
