export type AgentRole = 'FS' | 'MO' | 'CF' | 'CO' | 'CS' | 'ES' | 'ADMIN';
export type TrainingActivity = 'initial' | 'in-situ' | 'post-control' | 'recycling';

export const ROLE_LABELS: Record<AgentRole, string> = {
  FS: 'Formateur de saignée',
  MO: 'Moniteur',
  CF: 'Contrôleur de saignée',
  CO: 'Contrôleur ordinaire',
  CS: 'Chef secteur',
  ES: 'Équipe spéciale',
  ADMIN: 'Administrateur',
};

const TRAINING_PERMISSIONS: Record<AgentRole, readonly TrainingActivity[]> = {
  FS: ['initial'],
  MO: ['in-situ'],
  CF: ['initial', 'in-situ', 'post-control', 'recycling'],
  CO: [],
  CS: [],
  ES: [],
  ADMIN: ['initial', 'in-situ', 'post-control', 'recycling'],
};

export function canAccessTraining(role: AgentRole | undefined, activity: TrainingActivity) {
  return role !== undefined && TRAINING_PERMISSIONS[role].includes(activity);
}

export function hasTrainingAccess(role: AgentRole | undefined) {
  return role !== undefined && TRAINING_PERMISSIONS[role].length > 0;
}

type RouteParams = { kind?: unknown; session?: unknown };
type Session = { id: string; kind: 'initial' | 'recycling' };

/** Resolve shared screens from their actual session, never from a caller-supplied kind. */
export function trainingActivityForRoute(
  route: string,
  params: RouteParams = {},
  sessions: readonly Session[] = [],
): TrainingActivity | undefined {
  for (const activity of ['in-situ', 'post-control', 'recycling'] as const) {
    if (route === activity || route.startsWith(`${activity}/`)) return activity;
  }
  if (route === 'sessions') {
    if (params.kind === undefined || params.kind === 'initial') return 'initial';
    return params.kind === 'recycling' ? 'recycling' : undefined;
  }
  if (['session', 'dry-school', 'participants', 'evaluation', 'evaluate', 'report'].includes(route)) {
    return sessions.find((session) => session.id === params.session)?.kind;
  }
  return undefined;
}
