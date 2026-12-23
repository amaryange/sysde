export type WrittenControlResult = 'good' | 'bad';

export type WrittenControlCriterionId =
  | 'consumption'
  | 'depth'
  | 'slope'
  | 'injuries'
  | 'cleanliness'
  | 'appreciation';

export type WrittenControlAnswers = Record<WrittenControlCriterionId, WrittenControlResult>;

export const WRITTEN_CONTROL_CRITERIA: readonly {
  id: WrittenControlCriterionId;
  label: string;
  goodLabel?: string;
  badLabel?: string;
}[] = [
  { id: 'consumption', label: 'Consommation' },
  { id: 'depth', label: 'Profondeur' },
  { id: 'slope', label: 'Pente' },
  { id: 'injuries', label: 'Blessures' },
  { id: 'cleanliness', label: 'Propreté' },
  {
    id: 'appreciation',
    label: 'Appréciation',
    goodLabel: 'Admis',
    badLabel: 'Non admis',
  },
] as const;

export type WrittenControlParticipant = {
  id: string;
  name: string;
  role: 'Saigneur' | 'Planteur';
  reference: string;
  result?: WrittenControlResult;
};

/**
 * Temporary participants used while the control data source is not connected.
 * An absent result means that the participant has not been controlled yet;
 * `good` and `bad` are the only two business results.
 */
export const WRITTEN_CONTROL_PARTICIPANTS: readonly WrittenControlParticipant[] = [
  {
    id: 'nguessan-valentin',
    name: "N'GUESSAN Valentin",
    role: 'Saigneur',
    reference: '78-85-55-58',
  },
  {
    id: 'tanoh-yves',
    name: 'TANOH Yves',
    role: 'Saigneur',
    reference: '78-98-36-46',
    result: 'good',
  },
  {
    id: 'kouame-lisette',
    name: 'KOUAME Lisette',
    role: 'Planteur',
    reference: '76-98-81-18',
    result: 'bad',
  },
] as const;

const ALL_GOOD_ANSWERS: WrittenControlAnswers = {
  consumption: 'good',
  depth: 'good',
  slope: 'good',
  injuries: 'good',
  cleanliness: 'good',
  appreciation: 'good',
};

const answersByParticipant = new Map<string, WrittenControlAnswers>([
  ['tanoh-yves', ALL_GOOD_ANSWERS],
  ['kouame-lisette', { ...ALL_GOOD_ANSWERS, injuries: 'bad' }],
]);

const draftAnswersByParticipant = new Map<string, WrittenControlAnswers>();
const resultByParticipant = new Map<string, WrittenControlResult>();

export function getWrittenControlParticipants(): WrittenControlParticipant[] {
  return WRITTEN_CONTROL_PARTICIPANTS.map((participant) => ({
    ...participant,
    result: resultByParticipant.get(participant.id) ?? participant.result,
  }));
}

export function findWrittenControlParticipant(participantId?: string) {
  return getWrittenControlParticipants().find((participant) => participant.id === participantId);
}

export function getWrittenControlAnswers(participantId: string) {
  const answers = answersByParticipant.get(participantId);
  return answers ? { ...answers } : undefined;
}

export function stageWrittenControlAnswers(
  participantId: string,
  answers: WrittenControlAnswers,
) {
  draftAnswersByParticipant.set(participantId, { ...answers });
}

export function getStagedWrittenControlAnswers(participantId: string) {
  const answers = draftAnswersByParticipant.get(participantId);
  return answers ? { ...answers } : undefined;
}

export function clearStagedWrittenControlAnswers(participantId: string) {
  draftAnswersByParticipant.delete(participantId);
}

/** Temporary in-memory persistence until the controls API is connected. */
export function saveWrittenControlAnswers(
  participantId: string,
  answers: WrittenControlAnswers,
) {
  answersByParticipant.set(participantId, { ...answers });
  const result = Object.values(answers).some((answer) => answer === 'bad') ? 'bad' : 'good';
  resultByParticipant.set(participantId, result);
  return result;
}
