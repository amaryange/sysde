import { PLANTATION_VISIT_SECTIONS } from '@/data/plantation-visits';
import { type DrySchoolAnswers, evaluationResult, TRAINING_LOTS } from '@/data/training';
import { daysBetween, parseCalendarDate, startOfToday } from '@/lib/date';

export type InSituSaigneur = { id: string; name: string; reference: string };
/** Held on a single day, `date` (`YYYY-MM-DD`). */
export type InSituSession = { id: string; name: string; date: string; saigneurs: readonly InSituSaigneur[] };
export type InSituPlantation = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  sessions: readonly InSituSession[];
};
export type InSituVillage = { id: string; name: string; plantations: readonly InSituPlantation[] };
export type InSituSection = { id: string; name: string; lotName: string; villages: readonly InSituVillage[] };

function createInSituSection(
  sectionId: string,
  village: { id: string; name: string },
  plantationId: string,
  sessionId: string,
  date: string,
  latitude: number,
  longitude: number,
): InSituSection | null {
  const section = PLANTATION_VISIT_SECTIONS.find((item) => item.id === sectionId);
  const lot = TRAINING_LOTS.find((item) => item.id === sectionId);
  const plantation = section?.plantations.find((item) => item.id === plantationId);
  if (!section || !lot || !plantation) return null;

  return {
    id: section.id,
    name: section.name,
    lotName: lot.name,
    villages: [{
      ...village,
      plantations: [{
        id: plantation.id,
        name: plantation.name,
        latitude,
        longitude,
        radiusMeters: 250,
        sessions: [{
          id: sessionId,
          name: '1er perfectionnement in situ',
          date,
          saigneurs: lot.participants,
        }],
      }],
    }],
  };
}

/** Shared app names with demonstration villages, sessions and approximate GPS points. */
export const IN_SITU_SECTIONS: readonly InSituSection[] = [
  createInSituSection('modelis-01', { id: 'modelis', name: 'Modélis' }, 'plantation-blonde', 'blonde-premier', '2026-09-08', 5.35, -4.09),
  createInSituSection('kouassikro-02', { id: 'kouassikro', name: 'Kouassikro' }, 'plantation-koffi-ndri', 'koffi-premier', '2026-09-21', 5.36, -4.10),
].filter((section): section is InSituSection => section !== null);

/** Graded on the same criteria as the dry school. */
type EvaluationEntry = { answers: DrySchoolAnswers; note: string };
const presence = new Map<string, boolean>();
const evaluations = new Map<string, EvaluationEntry>();
const access = new Map<string, number>();
const key = (sessionId: string, saigneurId: string) => `${sessionId}:${saigneurId}`;

export function findInSituSection(id?: string) { return IN_SITU_SECTIONS.find((section) => section.id === id); }
export function findInSituSession(sessionId?: string) {
  for (const section of IN_SITU_SECTIONS) for (const village of section.villages) for (const plantation of village.plantations) {
    const session = plantation.sessions.find((item) => item.id === sessionId);
    if (session) return { section, village, plantation, session };
  }
  return undefined;
}

/** Whether the session's day has come; attendance cannot be taken ahead of it. */
export function hasInSituStarted(session: InSituSession, today = startOfToday()) {
  return daysBetween(parseCalendarDate(session.date), today) >= 0;
}

/** Unmarked reads as absent, as on the training attendance sheet. */
export function getInSituPresence(sessionId: string, saigneurId: string) { return presence.get(key(sessionId, saigneurId)) === true; }
export function setInSituPresence(sessionId: string, saigneurId: string, present: boolean) { presence.set(key(sessionId, saigneurId), present); }
export function getInSituEvaluation(sessionId: string, saigneurId: string) { return evaluations.get(key(sessionId, saigneurId)); }
export function setInSituEvaluation(sessionId: string, saigneurId: string, evaluation: EvaluationEntry) { evaluations.set(key(sessionId, saigneurId), evaluation); }

/** Only present saigneurs are evaluated, so they are the evaluation's total. */
export function presentSaigneurs(session: InSituSession) {
  return session.saigneurs.filter((person) => getInSituPresence(session.id, person.id));
}

export function inSituProgress(session: InSituSession) {
  const present = presentSaigneurs(session);
  return {
    total: session.saigneurs.length,
    present: present.length,
    // An evaluation left over from a saigneur since marked absent no longer counts.
    evaluated: present.filter((person) => getInSituEvaluation(session.id, person.id)).length,
    acquired: present.filter((person) => {
      const entry = getInSituEvaluation(session.id, person.id);
      return entry && evaluationResult(entry.answers) === 'acquired';
    }).length,
  };
}

/** Carried out once attendance is taken and every present saigneur is evaluated. */
export function isInSituDone(session: InSituSession) {
  const { present, evaluated } = inSituProgress(session);
  return present > 0 && evaluated === present;
}

/**
 * Granted when the session is opened from the plantation, after the GPS check.
 * It lapses after this long without activity, so a previous fix cannot unlock
 * a later visit, while an agent busy on the sheet is never cut off mid-task.
 */
const ACCESS_WINDOW_MS = 30 * 60_000;

export function grantInSituAccess(sessionId: string) { access.set(sessionId, Date.now() + ACCESS_WINDOW_MS); }
export function hasInSituAccess(sessionId: string) { return (access.get(sessionId) ?? 0) > Date.now(); }
/** Checks the grant and, while it holds, extends it: called on every action. */
export function refreshInSituAccess(sessionId: string) {
  if (!hasInSituAccess(sessionId)) return false;
  grantInSituAccess(sessionId);
  return true;
}
