import * as Location from 'expo-location';

import { ensureLocationAccess, getReliablePosition } from '@/lib/location';

/** A fix less precise than this cannot tell inside from outside a plantation. */
const MAX_ACCURACY_METERS = 100;

export type OnSiteTarget = { latitude: number; longitude: number; radiusMeters: number };

export type OnSiteResult =
  | { ok: true }
  | { ok: false; title: string; description: string };

export function distanceMeters(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const latitudeDelta = radians(b.latitude - a.latitude);
  const longitudeDelta = radians(b.longitude - a.longitude);
  const term = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) * Math.sin(longitudeDelta / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(term), Math.sqrt(1 - term));
}

/**
 * Whether the agent stands inside `target`. The fix's accuracy is added to the
 * distance, so a vague fix near the edge is refused rather than let through.
 * Failures carry the toast copy for the caller to show.
 */
export async function checkOnSite(target: OnSiteTarget): Promise<OnSiteResult> {
  try {
    const access = await ensureLocationAccess();
    if (access === 'denied') {
      return { ok: false, title: 'Accès à la position refusé', description: 'Autorisez l’accès à la position pour vérifier votre présence sur la plantation.' };
    }
    if (access === 'disabled') {
      return { ok: false, title: 'Localisation désactivée', description: 'Activez la localisation du téléphone pour vérifier votre présence sur la plantation.' };
    }
    const position = await getReliablePosition(Location.Accuracy.High, 30_000);
    if (!position) {
      return { ok: false, title: 'Position GPS indisponible', description: 'Aucune position récente reçue. Vérifiez la localisation de l’appareil, puis réessayez.' };
    }
    const accuracy = position.coords.accuracy;
    if (accuracy == null || accuracy > MAX_ACCURACY_METERS) {
      return { ok: false, title: 'Précision GPS insuffisante', description: 'Réessayez dans un endroit dégagé.' };
    }
    if (distanceMeters(position.coords, target) + accuracy > target.radiusMeters) {
      return { ok: false, title: 'Hors de la plantation', description: 'Vous n’êtes pas dans la plantation. Veuillez vous y rendre pour effectuer cette tâche.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, title: 'Vérification impossible', description: 'Impossible de vérifier la position. Réessayez dans un moment.' };
  }
}
