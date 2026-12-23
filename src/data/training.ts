import { findRecyclingGroup } from '@/data/recycling';
import { addDays, parseCalendarDate, startOfToday } from '@/lib/date';

export type TrainingKind = 'initial' | 'recycling';
export type TrainingEvaluation = 'acquired' | 'review';

export type TrainingParticipant = { id: string; name: string; reference: string };
export type TrainingLot = {
  id: string;
  name: string;
  participants: readonly TrainingParticipant[];
};
export type TrainingSessionStatus = 'pending' | 'done';
export type TrainingSession = {
  id: string;
  kind: TrainingKind;
  lotId: string;
  /** A recycling is held once a year for one group of saigneurs, whose list
   *  it takes instead of the lot's. */
  groupId?: string;
  name: string;
  /** Calendar days, `YYYY-MM-DD`. `endDate` is the last attendance day, the
   *  `attendanceDayCount(session)`-th session day from `startDate` (see
   *  `isSessionDay`). */
  startDate: string;
  endDate: string;
  /** Set by the server once the session has been held. Stated rather than
   *  derived from evaluations, which are only kept for the app's lifetime. */
  status: TrainingSessionStatus;
};

/** Length of the dry school's attendance period, in session days: Monday to
 *  Saturday, Sundays skipped. The evaluation opens on the next session day.
 *  Provisional: the business rule may move to a per-session value once the API
 *  serves one. Public holidays are not accounted for yet. */
export const ATTENDANCE_DAYS = 20;

/** A saigneurs' recycling is held over three consecutive days, between
 *  February and March. */
export const RECYCLING_ATTENDANCE_DAYS = 3;

/** Attendance days for a session, by kind. */
export function attendanceDayCount(session: Pick<TrainingSession, 'kind'>) {
  return session.kind === 'recycling' ? RECYCLING_ATTENDANCE_DAYS : ATTENDANCE_DAYS;
}

/** Sample data for the formation flow, pending the real lots and sessions API. */
export const TRAINING_LOTS: readonly TrainingLot[] = [
  {
    id: 'modelis-01',
    name: 'Lot Modélis 01',
    participants: [
      { id: 'nguessan-valentin', name: "N’GUESSAN Valentin", reference: '78-85-55-58' },
      { id: 'tanoh-yves', name: 'TANOH Yves', reference: '78-98-36-46' },
      { id: 'koffi-armand', name: 'KOFFI Armand', reference: '77-41-20-36' },
    ],
  },
  {
    id: 'kouassikro-02',
    name: 'Lot Kouassikro 02',
    participants: [
      { id: 'kouame-lisette', name: 'KOUAMÉ Lisette', reference: '76-98-81-18' },
      { id: 'amani-jean', name: 'AMANI Jean', reference: '74-31-60-22' },
      { id: 'akissi-marie', name: 'AKISSI Marie', reference: '71-58-43-10' },
    ],
  },
];

/** Dates are spread so every phase can be exercised in mid-October 2026: a
 *  finished session, one in its attendance period, one whose evaluation is
 *  open, and upcoming ones. */
export const TRAINING_SESSIONS: readonly TrainingSession[] = [
  { id: 'initial-modelis-sep', kind: 'initial', lotId: 'modelis-01', name: 'Session de septembre', startDate: '2026-09-01', endDate: '2026-09-23', status: 'done' },
  { id: 'initial-modelis-oct', kind: 'initial', lotId: 'modelis-01', name: 'Session d’octobre', startDate: '2026-10-08', endDate: '2026-10-30', status: 'pending' },
  { id: 'initial-modelis-nov', kind: 'initial', lotId: 'modelis-01', name: 'Session de novembre', startDate: '2026-11-02', endDate: '2026-11-24', status: 'pending' },
  { id: 'initial-kouassikro-oct', kind: 'initial', lotId: 'kouassikro-02', name: 'Session d’octobre', startDate: '2026-09-28', endDate: '2026-10-20', status: 'pending' },
  { id: 'initial-kouassikro-nov', kind: 'initial', lotId: 'kouassikro-02', name: 'Session de novembre', startDate: '2026-11-16', endDate: '2026-12-08', status: 'pending' },
  // Recycling runs once a year per group, over three days in February–March:
  // last campaign's sessions can be filled in, next campaign's show as upcoming.
  { id: 'recycling-modelis-g1-2026', kind: 'recycling', lotId: 'modelis-01', groupId: 'modelis-01-groupe-1', name: 'Recyclage 2026', startDate: '2026-02-17', endDate: '2026-02-19', status: 'done' },
  { id: 'recycling-modelis-g1-2027', kind: 'recycling', lotId: 'modelis-01', groupId: 'modelis-01-groupe-1', name: 'Recyclage 2027', startDate: '2027-02-16', endDate: '2027-02-18', status: 'pending' },
  { id: 'recycling-modelis-g2-2026', kind: 'recycling', lotId: 'modelis-01', groupId: 'modelis-01-groupe-2', name: 'Recyclage 2026', startDate: '2026-03-03', endDate: '2026-03-05', status: 'done' },
  { id: 'recycling-modelis-g2-2027', kind: 'recycling', lotId: 'modelis-01', groupId: 'modelis-01-groupe-2', name: 'Recyclage 2027', startDate: '2027-03-02', endDate: '2027-03-04', status: 'pending' },
  { id: 'recycling-kouassikro-g1-2026', kind: 'recycling', lotId: 'kouassikro-02', groupId: 'kouassikro-02-groupe-1', name: 'Recyclage 2026', startDate: '2026-03-10', endDate: '2026-03-12', status: 'done' },
  { id: 'recycling-kouassikro-g1-2027', kind: 'recycling', lotId: 'kouassikro-02', groupId: 'kouassikro-02-groupe-1', name: 'Recyclage 2027', startDate: '2027-03-09', endDate: '2027-03-11', status: 'pending' },
];

export type DrySchoolCriterionId = 'injuries' | 'depth' | 'cleanliness' | 'consumption' | 'slope';
export type DrySchoolCriterionResult = 'good' | 'bad';
export type DrySchoolAnswers = Record<DrySchoolCriterionId, DrySchoolCriterionResult>;

/** Blessure, profondeur and propreté are confirmed. Consommation and pente are
 *  placeholders taken from the plantation written control, pending the final
 *  list from the business side. */
export const DRY_SCHOOL_CRITERIA: readonly { id: DrySchoolCriterionId; label: string }[] = [
  { id: 'injuries', label: 'Blessure' },
  { id: 'depth', label: 'Profondeur' },
  { id: 'cleanliness', label: 'Propreté' },
  { id: 'consumption', label: 'Consommation' },
  { id: 'slope', label: 'Pente' },
];

export function isTrainingKind(value: string | undefined): value is TrainingKind {
  return value === 'initial' || value === 'recycling';
}

export function trainingKindLabel(kind: TrainingKind) {
  return kind === 'initial' ? 'Formation initiale' : 'Recyclage des saigneurs';
}

export function findTrainingSession(sessionId?: string) {
  return TRAINING_SESSIONS.find((session) => session.id === sessionId);
}

export function findTrainingLot(lotId?: string) {
  return TRAINING_LOTS.find((lot) => lot.id === lotId);
}

export function trainingParticipants(session?: TrainingSession) {
  if (session?.groupId) return findRecyclingGroup(session.groupId)?.group.saigneurs ?? [];
  return findTrainingLot(session?.lotId)?.participants ?? [];
}

/** A group is recycled once a year: this year's session, if one is planned. */
export function currentRecyclingSession(groupId: string, today = startOfToday()) {
  const year = String(today.getFullYear());
  return TRAINING_SESSIONS.find((session) =>
    session.kind === 'recycling' && session.groupId === groupId && session.startDate.startsWith(year));
}

export type AttendanceDay = { day: number; date: Date };
/** What the attendance helpers need from a session: when it starts and, through
 *  its kind, how many days it runs. */
export type AttendancePeriod = Pick<TrainingSession, 'startDate' | 'kind'>;

/** The initial training runs Monday to Saturday; a recycling's three days are
 *  consecutive. */
function isSessionDay(session: AttendancePeriod, date: Date) {
  return session.kind === 'recycling' || date.getDay() !== 0;
}

/** Day 1 to the session's last attendance day, each with its calendar date. */
export function attendanceDays(session: AttendancePeriod): AttendanceDay[] {
  const days: AttendanceDay[] = [];
  for (let date = parseCalendarDate(session.startDate); days.length < attendanceDayCount(session); date = addDays(date, 1)) {
    if (isSessionDay(session, date)) days.push({ day: days.length + 1, date });
  }
  return days;
}

/**
 * The initial training is evaluated once its attendance period is over. A
 * recycling lasts three days and the agent evaluates on site, so its
 * evaluation opens with the first day.
 */
export function evaluationOpensOn(session: AttendancePeriod) {
  const days = attendanceDays(session);
  if (session.kind === 'recycling') return days[0].date;
  let date = addDays(days[days.length - 1].date, 1);
  while (!isSessionDay(session, date)) date = addDays(date, 1);
  return date;
}

export type DrySchoolPhase =
  | { kind: 'upcoming'; startsOn: Date }
  | { kind: 'attendance'; day: number }
  | { kind: 'evaluation' };

/**
 * Where the attendance stands today, from the start date alone: attendance
 * from day 1 to the last day, evaluation after. A Sunday inside the period
 * keeps the last day reached open. The server will eventually state this.
 */
export function drySchoolPhase(session: AttendancePeriod, today = startOfToday()): DrySchoolPhase {
  const days = attendanceDays(session);
  const reached = days.filter((entry) => entry.date.getTime() <= today.getTime()).length;
  if (reached === 0) return { kind: 'upcoming', startsOn: days[0].date };
  const periodEnds = session.kind === 'recycling'
    ? addDays(days[days.length - 1].date, 1)
    : evaluationOpensOn(session);
  if (today.getTime() < periodEnds.getTime()) return { kind: 'attendance', day: reached };
  return { kind: 'evaluation' };
}

export function isEvaluationOpen(session: AttendancePeriod, today = startOfToday()) {
  return today.getTime() >= evaluationOpensOn(session).getTime();
}

/** Last attendance day that has been reached, 0 before the session starts. */
export function reachedAttendanceDay(session: AttendancePeriod, today = startOfToday()) {
  const phase = drySchoolPhase(session, today);
  if (phase.kind === 'upcoming') return 0;
  return phase.kind === 'attendance' ? phase.day : attendanceDayCount(session);
}
type EvaluationEntry = { answers: DrySchoolAnswers; note: string };
const presenceByDay = new Map<string, boolean>();
const evaluationBySession = new Map<string, EvaluationEntry>();
const key = (sessionId: string, participantId: string) => `${sessionId}:${participantId}`;
const dayKey = (sessionId: string, day: number, participantId: string) => `${sessionId}:${day}:${participantId}`;

/** Session-local prototype state. It will be replaced by server data. */
export function getTrainingPresence(sessionId: string, day: number, participantId: string) {
  return presenceByDay.get(dayKey(sessionId, day, participantId)) === true;
}

/** Ignored once the day is submitted: a validated sheet is final. */
export function setTrainingPresence(sessionId: string, day: number, participantId: string, present: boolean) {
  if (isAttendanceSubmitted(sessionId, day)) return;
  presenceByDay.set(dayKey(sessionId, day, participantId), present);
}

export type GroupPhoto = { uri: string; takenAt: Date };
const groupPhotoBySession = new Map<string, GroupPhoto>();

/** One group photo per session. The URI points at the app's cache until the
 *  photo can be uploaded with the rest of the session's data. */
export function getGroupPhoto(sessionId: string) {
  return groupPhotoBySession.get(sessionId);
}

export function setGroupPhoto(sessionId: string, photo: GroupPhoto) {
  groupPhotoBySession.set(sessionId, photo);
}

const submittedAttendance = new Set<string>();
const submittedKey = (sessionId: string, day: number) => `${sessionId}:${day}`;

export function isAttendanceSubmitted(sessionId: string, day: number) {
  return submittedAttendance.has(submittedKey(sessionId, day));
}

/** Locks one day's sheet for good. There is no way back from here. */
export function submitAttendance(sessionId: string, day: number) {
  submittedAttendance.add(submittedKey(sessionId, day));
}

/** Days a participant was marked present, out of the whole period. */
export function participantAttendance(sessionId: string, participantId: string) {
  const session = findTrainingSession(sessionId);
  const days = session ? attendanceDayCount(session) : 0;
  let present = 0;
  for (let day = 1; day <= days; day += 1) {
    if (getTrainingPresence(sessionId, day, participantId)) present += 1;
  }
  return present;
}

/**
 * Who can be evaluated. A recycling only evaluates the saigneurs who attended
 * it — marked present on at least one of its days. The initial training
 * evaluates its whole roster.
 */
export function evaluableParticipants(session?: TrainingSession) {
  const participants = trainingParticipants(session);
  if (!session || session.kind !== 'recycling') return participants;
  return participants.filter((person) => participantAttendance(session.id, person.id) > 0);
}

export function getTrainingEvaluation(sessionId: string, participantId: string) {
  return evaluationBySession.get(key(sessionId, participantId));
}

export function setTrainingEvaluation(sessionId: string, participantId: string, evaluation: EvaluationEntry) {
  evaluationBySession.set(key(sessionId, participantId), evaluation);
}

/** Acquired only when every criterion is good. */
export function evaluationResult(answers: DrySchoolAnswers): TrainingEvaluation {
  return Object.values(answers).every((answer) => answer === 'good') ? 'acquired' : 'review';
}

export function trainingProgress(sessionId: string) {
  const session = findTrainingSession(sessionId);
  const participants = trainingParticipants(session);
  const day = session ? reachedAttendanceDay(session) : 0;
  const evaluable = evaluableParticipants(session);
  return {
    total: participants.length,
    /** Participants open to evaluation: the roster, or for a recycling only
     *  those who attended. */
    evaluable: evaluable.length,
    /** Attendance day that the "present" count refers to; 0 before day 1. */
    day,
    present: day > 0 ? participants.filter((person) => getTrainingPresence(sessionId, day, person.id)).length : 0,
    evaluated: evaluable.filter((person) => getTrainingEvaluation(sessionId, person.id)).length,
    acquired: evaluable.filter((person) => {
      const entry = getTrainingEvaluation(sessionId, person.id);
      return entry && evaluationResult(entry.answers) === 'acquired';
    }).length,
  };
}
