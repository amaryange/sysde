import type { AgentRole } from '@/lib/training-permissions';

export type MeetingActivity = 'vulgarisation' | 'conference' | 'voyage' | 'foire';

const ALL_MEETINGS: readonly MeetingActivity[] = ['vulgarisation', 'conference', 'voyage', 'foire'];

/** Formats of « Rencontre technique » each role may open. */
const MEETING_PERMISSIONS: Record<AgentRole, readonly MeetingActivity[]> = {
  FS: [],
  MO: ['vulgarisation'],
  CF: [],
  CO: [],
  CS: ['conference', 'voyage', 'foire'],
  ES: [],
  ADMIN: ALL_MEETINGS,
};

export function canAccessMeeting(role: AgentRole | undefined, activity: MeetingActivity) {
  return role !== undefined && MEETING_PERMISSIONS[role].includes(activity);
}

export function hasMeetingAccess(role: AgentRole | undefined) {
  return role !== undefined && MEETING_PERMISSIONS[role].length > 0;
}
