import { getInSituEvaluation } from '@/data/in-situ';
import { PLANTATION_VISIT_SECTIONS } from '@/data/plantation-visits';
import { DRY_SCHOOL_CRITERIA, type DrySchoolAnswers, TRAINING_LOTS } from '@/data/training';

export type PostControlSaigneur = {
  id: string;
  name: string;
  reference: string;
};

export type PostControlMonitor = {
  id: string;
  name: string;
  section: string;
  lot: string;
  /** The in-situ session the monitor led, whose evaluations are the ones checked here. */
  inSituSessionId: string;
  saigneurs: readonly PostControlSaigneur[];
};

/** Graded on the same criteria as the dry school and the in-situ session. */
export type PostControlAppraisal = { answers: DrySchoolAnswers; note: string };

/** Example monitor assignments until the control API is connected. */
function createPostControlMonitor(
  id: string,
  name: string,
  sectionId: string,
  inSituSessionId: string,
): PostControlMonitor {
  const section = PLANTATION_VISIT_SECTIONS.find((item) => item.id === sectionId);
  const lot = TRAINING_LOTS.find((item) => item.id === sectionId);
  if (!section || !lot) throw new Error(`Missing section or training lot for ${sectionId}`);

  return { id, name, section: section.name, lot: lot.name, inSituSessionId, saigneurs: lot.participants };
}

export const POST_CONTROL_MONITORS: readonly PostControlMonitor[] = [
  createPostControlMonitor('yapi-francois', 'YAPI François', 'kouassikro-02', 'koffi-premier'),
  createPostControlMonitor('kouadio-serge', 'KOUADIO Serge', 'modelis-01', 'blonde-premier'),
];

const presence = new Map<string, boolean>();
const appraisals = new Map<string, PostControlAppraisal>();
const key = (monitorId: string, saigneurId: string) => `${monitorId}:${saigneurId}`;

export function findPostControlMonitor(id?: string) {
  return POST_CONTROL_MONITORS.find((monitor) => monitor.id === id);
}

/** Unmarked reads as absent, as on the other attendance sheets. */
export function getPostControlPresence(monitorId: string, saigneurId: string) {
  return presence.get(key(monitorId, saigneurId)) === true;
}

export function setPostControlPresence(monitorId: string, saigneurId: string, present: boolean) {
  presence.set(key(monitorId, saigneurId), present);
}

/** Only present saigneurs are controlled. */
export function presentPostControlSaigneurs(monitor: PostControlMonitor) {
  return monitor.saigneurs.filter((person) => getPostControlPresence(monitor.id, person.id));
}

/**
 * Demonstration grades for the monitor, so the comparison has something to
 * show before the in-situ evaluation has been filled in on this device. Every
 * fourth criterion is marked bad, offset per saigneur so no two look alike.
 */
function sampleMonitorAppraisal(monitor: PostControlMonitor, saigneurId: string): PostControlAppraisal | undefined {
  const index = monitor.saigneurs.findIndex((person) => person.id === saigneurId);
  if (index < 0) return undefined;
  const answers = Object.fromEntries(
    DRY_SCHOOL_CRITERIA.map((criterion, criterionIndex) => [
      criterion.id,
      (index + criterionIndex) % 4 === 0 ? 'bad' : 'good',
    ]),
  ) as DrySchoolAnswers;
  return { answers, note: '' };
}

/** What the monitor gave the saigneur during the in-situ session. */
export function getMonitorAppraisal(monitor: PostControlMonitor, saigneurId: string): PostControlAppraisal | undefined {
  return getInSituEvaluation(monitor.inSituSessionId, saigneurId) ?? sampleMonitorAppraisal(monitor, saigneurId);
}

/** What the controller gives the saigneur now. */
export function getControllerAppraisal(monitorId: string, saigneurId: string) {
  return appraisals.get(key(monitorId, saigneurId));
}

export function setControllerAppraisal(monitorId: string, saigneurId: string, appraisal: PostControlAppraisal) {
  appraisals.set(key(monitorId, saigneurId), appraisal);
}

/** Criteria on which the monitor and the controller gave the same grade. */
export function agreementCount(monitor: DrySchoolAnswers, controller: DrySchoolAnswers) {
  return DRY_SCHOOL_CRITERIA.filter((criterion) => monitor[criterion.id] === controller[criterion.id]).length;
}

export function postControlProgress(monitor: PostControlMonitor) {
  const present = presentPostControlSaigneurs(monitor);
  return {
    total: monitor.saigneurs.length,
    present: present.length,
    // A control left over from a saigneur since marked absent no longer counts.
    controlled: present.filter((person) => getControllerAppraisal(monitor.id, person.id)).length,
  };
}
