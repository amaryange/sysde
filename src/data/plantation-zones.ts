import { CONFORMITY_SECTIONS } from '@/data/conformity';
import { PLANTATION_VISIT_SECTIONS } from '@/data/plantation-visits';
import { hasPlantationAccess } from '@/lib/plantation-permissions';
import type { AgentRole } from '@/lib/training-permissions';

/** A plantation's perimeter as the map draws it: a circle around its GPS point. */
export type PlantationZone = {
  id: string;
  name: string;
  sectionName: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
};

/**
 * Every plantation with a known GPS point. The circle is the same perimeter
 * the on-site check uses, until real plantation polygons come from the API.
 * Plantations without coordinates yet are left out: they cannot be drawn.
 */
const PLANTATION_ZONES: readonly PlantationZone[] = CONFORMITY_SECTIONS.flatMap((section) => {
  const sectionName = PLANTATION_VISIT_SECTIONS.find((item) => item.id === section.id)?.shortName ?? section.name;
  return section.villages.flatMap((village) => village.plantations.map((plantation) => ({
    id: plantation.id,
    name: plantation.name,
    sectionName,
    latitude: plantation.latitude,
    longitude: plantation.longitude,
    radiusMeters: plantation.radiusMeters,
  })));
});

/** The plantations the agent works on: all of them for a role with a plantation module, none otherwise. */
export function plantationZonesFor(role: AgentRole | undefined): readonly PlantationZone[] {
  return hasPlantationAccess(role) ? PLANTATION_ZONES : [];
}
