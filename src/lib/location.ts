import * as Location from 'expo-location';

/** Waits up to `timeoutMs` for the next GPS fix (emulators emit one shortly after SET LOCATION). */
function waitForNextFix(
  accuracy: Location.LocationAccuracy,
  timeoutMs: number,
): Promise<Location.LocationObject | null> {
  return new Promise((resolve) => {
    let subscription: Location.LocationSubscription | null = null;
    let settled = false;

    const finish = (value: Location.LocationObject | null) => {
      if (settled) return;
      settled = true;
      subscription?.remove();
      resolve(value);
    };

    const timer = setTimeout(() => finish(null), timeoutMs);

    Location.watchPositionAsync({ accuracy }, (position) => {
      clearTimeout(timer);
      finish(position);
    })
      .then((sub) => {
        subscription = sub;
        if (settled) sub.remove();
      })
      .catch(() => {
        clearTimeout(timer);
        finish(null);
      });
  });
}

/**
 * Fetches a usable device position. `getCurrentPositionAsync` throws
 * "Current location is unavailable" when there is no fresh fix (common on
 * emulators or with location services just turned on), so we fall back to the
 * last known position, then to the next emitted fix, before giving up.
 */
export async function getReliablePosition(
  accuracy: Location.LocationAccuracy = Location.Accuracy.Balanced,
): Promise<Location.LocationObject | null> {
  try {
    return await Location.getCurrentPositionAsync({ accuracy });
  } catch {
    const lastKnown = await Location.getLastKnownPositionAsync();
    if (lastKnown) return lastKnown;
    return waitForNextFix(accuracy, 8000);
  }
}

/** Requests foreground permission, returning whether it was granted. */
export async function ensureLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}
