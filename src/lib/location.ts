import * as Location from 'expo-location';
import { AppState, Platform } from 'react-native';

function withTimeout<T>(operation: Promise<T>, timeoutMs: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race<T | null>([
    operation,
    new Promise<null>((resolve) => { timer = setTimeout(() => resolve(null), timeoutMs); }),
  ]).finally(() => clearTimeout(timer));
}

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
  maxAgeMs?: number,
): Promise<Location.LocationObject | null> {
  const isFresh = (position: Location.LocationObject) =>
    maxAgeMs === undefined || Date.now() - position.timestamp <= maxAgeMs;

  try {
    const current = await withTimeout(Location.getCurrentPositionAsync({ accuracy }), 8000);
    if (current && isFresh(current)) return current;
  } catch {
    // Fall through to the most recent fix or the next emitted position.
  }
  try {
    const lastKnown = await withTimeout(Location.getLastKnownPositionAsync(
      maxAgeMs === undefined ? undefined : { maxAge: maxAgeMs },
    ), 2000);
    if (lastKnown && isFresh(lastKnown)) return lastKnown;
  } catch {
    // Wait for the next fix instead.
  }
  const nextFix = await waitForNextFix(accuracy, 8000);
  return nextFix && isFresh(nextFix) ? nextFix : null;
}

/**
 * Resolves once the app is in the foreground again, or after `timeoutMs`.
 * A system dialog (the "turn on location" one) puts the app in the
 * background, and a toast raised before it returns is never shown.
 */
function untilAppActive(timeoutMs = 2000): Promise<void> {
  if (AppState.currentState === 'active') return Promise.resolve();
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      subscription.remove();
      resolve();
    };
    const timer = setTimeout(finish, timeoutMs);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') finish();
    });
  });
}

/**
 * `granted`: the position can be read. `denied`: the app may not read it.
 * `disabled`: the device's location switch is off and the user kept it off.
 */
export type LocationAccess = 'granted' | 'denied' | 'disabled';

/**
 * Makes the position readable before asking for it: foreground permission
 * first, then the device's location switch. When the switch is off, Android's
 * "turn on location" dialog is shown here, once. Without this check every
 * position call below raises that dialog again, so a user who refuses is
 * asked two or three times in a row and gets a misleading "no GPS signal".
 */
export async function ensureLocationAccess(): Promise<LocationAccess> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return 'denied';
  if (await Location.hasServicesEnabledAsync()) return 'granted';
  if (Platform.OS !== 'android') return 'disabled';
  let enabled = true;
  try {
    await Location.enableNetworkProviderAsync();
  } catch {
    enabled = false;
  }
  await untilAppActive();
  return enabled && (await Location.hasServicesEnabledAsync()) ? 'granted' : 'disabled';
}
