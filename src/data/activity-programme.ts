import type { Href } from 'expo-router';

import type { TaskKind, TaskStatus } from '@/components/task-row';
import { canAccessMeeting, type MeetingActivity } from '@/lib/meeting-permissions';
import { canAccessPlantation, type PlantationActivity } from '@/lib/plantation-permissions';
import {
  canAccessTraining,
  type AgentRole,
  type TrainingActivity,
} from '@/lib/training-permissions';
import { daysInMonth, startOfToday } from '@/lib/date';

/** Which permission an entry falls under, so the agenda follows the same
 *  matrix as the modules it links to. */
type ProgrammeAccess =
  | { training: TrainingActivity }
  | { plantation: PlantationActivity }
  | { meeting: MeetingActivity };

type ProgrammeTemplate = {
  id: string;
  /** Day of the month; moved off the weekend and clamped to the month's end. */
  day: number;
  time: string;
  title: string;
  place: string;
  kind: TaskKind;
  access: ProgrammeAccess;
  route: Href;
  /** Marks a past entry as overdue rather than done, so the demo shows both. */
  lateIfPast?: boolean;
};

export type ProgrammeEntry = {
  id: string;
  date: Date;
  time: string;
  title: string;
  place: string;
  kind: TaskKind;
  status: TaskStatus;
  route: Href;
};

/**
 * Demo agenda, laid onto whichever month is current so the screen always has
 * something to show. To be replaced by the agent's planning from the server.
 */
const TEMPLATES: readonly ProgrammeTemplate[] = [
  { id: 'initial-a-1', day: 2, time: '08:00', title: 'Formation initiale — groupe A', place: 'VILLAGE_MODELIS_GIS', kind: 'formation', access: { training: 'initial' }, route: '/activities/formation' },
  { id: 'visit-blonde', day: 3, time: '09:30', title: 'Visite de plantation Blondé', place: 'VILLAGE_MODELIS_GIS', kind: 'visite', access: { plantation: 'visits' }, route: '/activities/plantation/visits' },
  { id: 'vulgarisation-01', day: 4, time: '14:00', title: 'Groupe de vulgarisation — section 01', place: 'VILLAGE_KOUASSIKRO', kind: 'rencontre', access: { meeting: 'vulgarisation' }, route: '/activities/rencontre' },
  { id: 'in-situ-koffi', day: 5, time: '08:30', title: 'Perfectionnement in situ — plantation Koffi Ndri', place: 'VILLAGE_KOUASSIKRO', kind: 'formation', access: { training: 'in-situ' }, route: '/activities/formation/in-situ' },
  { id: 'conformite-dylan', day: 6, time: '10:00', title: 'Visite de conformité — plantation Dylan Dab', place: 'VILLAGE_MODELIS_GIS', kind: 'visite', access: { plantation: 'conformite' }, route: '/activities/plantation/conformite', lateIfPast: true },
  { id: 'initial-b-1', day: 9, time: '08:00', title: 'Formation initiale — groupe B', place: 'VILLAGE_KOUASSIKRO', kind: 'formation', access: { training: 'initial' }, route: '/activities/formation' },
  { id: 'conference-fertilisation', day: 9, time: '15:00', title: 'Conférence thématique — fertilisation', place: 'VILLAGE_ABOUDE', kind: 'rencontre', access: { meeting: 'conference' }, route: '/activities/rencontre' },
  { id: 'intervention-amani', day: 10, time: '09:00', title: "Visite d'intervention — plantation Amani Yao", place: 'VILLAGE_KOUASSIKRO', kind: 'visite', access: { plantation: 'intervention' }, route: '/activities/plantation' },
  { id: 'verger-blonde', day: 11, time: '10:30', title: 'Découverte du verger Blondé', place: 'VILLAGE_MODELIS_GIS', kind: 'visite', access: { plantation: 'verger' }, route: '/activities/plantation/verger', lateIfPast: true },
  { id: 'post-control-1', day: 12, time: '08:30', title: 'Suivi post-perfectionnement — moniteur Kouamé', place: 'VILLAGE_MODELIS_GIS', kind: 'formation', access: { training: 'post-control' }, route: '/activities/formation/post-control' },
  { id: 'initial-c-1', day: 16, time: '08:00', title: 'Formation initiale — groupe C', place: 'VILLAGE_ABOUDE', kind: 'formation', access: { training: 'initial' }, route: '/activities/formation' },
  { id: 'vulgarisation-02', day: 17, time: '13:00', title: 'Groupe de vulgarisation — section 02', place: 'VILLAGE_MODELIS_GIS', kind: 'rencontre', access: { meeting: 'vulgarisation' }, route: '/activities/rencontre' },
  { id: 'recycling-g1', day: 18, time: '09:00', title: 'Recyclage des saigneurs — groupe 1', place: 'VILLAGE_KOUASSIKRO', kind: 'formation', access: { training: 'recycling' }, route: '/activities/formation/recycling' },
  { id: 'initial-b-2', day: 19, time: '08:00', title: 'Formation initiale — groupe B', place: 'VILLAGE_KOUASSIKRO', kind: 'formation', access: { training: 'initial' }, route: '/activities/formation' },
  { id: 'visit-ravin', day: 19, time: '10:30', title: 'Visite de plantation Ravin', place: 'VILLAGE_MODELIS_GIS', kind: 'visite', access: { plantation: 'visits' }, route: '/activities/plantation/visits' },
  { id: 'voyage-station', day: 20, time: '07:30', title: "Voyage d'étude — station de recherche", place: 'STATION_BIMBRESSO', kind: 'rencontre', access: { meeting: 'voyage' }, route: '/activities/rencontre' },
  { id: 'in-situ-blonde', day: 23, time: '09:00', title: 'Perfectionnement in situ — plantation Blondé', place: 'VILLAGE_MODELIS_GIS', kind: 'formation', access: { training: 'in-situ' }, route: '/activities/formation/in-situ' },
  { id: 'conformite-amani', day: 24, time: '10:00', title: 'Visite de conformité — plantation Amani Yao', place: 'VILLAGE_KOUASSIKRO', kind: 'visite', access: { plantation: 'conformite' }, route: '/activities/plantation/conformite' },
  { id: 'foire', day: 25, time: '14:00', title: 'Foire aux régisseurs', place: 'VILLAGE_ABOUDE', kind: 'rencontre', access: { meeting: 'foire' }, route: '/activities/rencontre' },
  { id: 'intervention-ravin', day: 26, time: '09:00', title: "Visite d'intervention — plantation Ravin", place: 'VILLAGE_MODELIS_GIS', kind: 'visite', access: { plantation: 'intervention' }, route: '/activities/plantation' },
  { id: 'initial-a-2', day: 27, time: '08:00', title: 'Formation initiale — groupe A', place: 'VILLAGE_MODELIS_GIS', kind: 'formation', access: { training: 'initial' }, route: '/activities/formation' },
  { id: 'visit-koffi', day: 30, time: '10:00', title: 'Visite de plantation Koffi Ndri', place: 'VILLAGE_KOUASSIKRO', kind: 'visite', access: { plantation: 'visits' }, route: '/activities/plantation/visits' },
];

function canAccess(role: AgentRole | undefined, access: ProgrammeAccess) {
  if ('training' in access) return canAccessTraining(role, access.training);
  if ('plantation' in access) return canAccessPlantation(role, access.plantation);
  return canAccessMeeting(role, access.meeting);
}

/** Moves a weekend day onto the nearest weekday that stays inside the month. */
function workday(year: number, month: number, day: number) {
  const last = daysInMonth(new Date(year, month, 1));
  let date = new Date(year, month, Math.min(day, last));
  if (date.getDay() === 6) date = new Date(year, month, date.getDate() - 1);
  if (date.getDay() === 0) {
    date = new Date(year, month, date.getDate() + (date.getDate() < last ? 1 : -2));
  }
  return date;
}

/** The agent's entries for the month `reference` falls in, sorted by time. */
export function getMonthProgramme(role: AgentRole | undefined, reference: Date): ProgrammeEntry[] {
  const today = startOfToday();
  const year = reference.getFullYear();
  const month = reference.getMonth();

  return TEMPLATES.filter((template) => canAccess(role, template.access))
    .map((template) => {
      const date = workday(year, month, template.day);
      const isPast = date < today;
      const status: TaskStatus = isPast ? (template.lateIfPast ? 'late' : 'done') : 'todo';
      return {
        id: template.id,
        date,
        time: template.time,
        title: template.title,
        place: template.place,
        kind: template.kind,
        status,
        route: template.route,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime() || a.time.localeCompare(b.time));
}

/** Calendar key for grouping entries by day without time-zone drift. */
export function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}
