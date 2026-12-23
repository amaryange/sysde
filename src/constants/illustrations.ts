import { type ImageSource } from 'expo-image';

import { type TrainingKind } from '@/data/training';

const FORMATION_INITIALE = require('@/assets/images/formation-saignee-hevea.png');

/** Banner artwork for every screen of the perfectionnement in situ flow. */
export const IN_SITU_BANNER_IMAGE: ImageSource = require('@/assets/images/formation-in-situ.png');

/**
 * The banner artwork for a training flow, held in one place so every screen of
 * the flow — sessions, a session, attendance, evaluation, report — wears the
 * same picture. `undefined` leaves the banner on its drawn plantation scene.
 */
export function trainingBannerImage(kind: TrainingKind | undefined): ImageSource | undefined {
  return kind === 'initial' ? FORMATION_INITIALE : undefined;
}
