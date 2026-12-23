import type { AgentRole } from '@/lib/training-permissions';

export type PlantationActivity = 'visits' | 'intervention' | 'conformite' | 'verger';

/** Cahier des charges, pages 4–5. CF and CO are distinct roles. */
const PLANTATION_PERMISSIONS: Record<AgentRole, readonly PlantationActivity[]> = {
  FS: [],
  MO: ['visits', 'verger'],
  CF: [],
  CO: ['visits', 'conformite'],
  CS: ['visits'],
  ES: ['intervention'],
  ADMIN: ['visits', 'intervention', 'conformite', 'verger'],
};

export function canAccessPlantation(role: AgentRole | undefined, activity: PlantationActivity) {
  return role !== undefined && PLANTATION_PERMISSIONS[role].includes(activity);
}

export function hasPlantationAccess(role: AgentRole | undefined) {
  return role !== undefined && PLANTATION_PERMISSIONS[role].length > 0;
}

/** All detail, control, report and capture pages inherit their module's permission. */
export function plantationActivityForRoute(route: string): PlantationActivity | undefined {
  for (const activity of ['visits', 'intervention', 'conformite', 'verger'] as const) {
    if (route === activity || route.startsWith(`${activity}/`)) return activity;
  }
  return undefined;
}
