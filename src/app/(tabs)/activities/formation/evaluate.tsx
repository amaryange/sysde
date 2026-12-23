import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { CriteriaEvaluationForm, initialAnswers } from '@/components/criteria-evaluation-form';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { trainingBannerImage } from '@/constants/illustrations';
import {
  attendanceDayCount,
  type DrySchoolAnswers,
  type DrySchoolCriterionId,
  type DrySchoolCriterionResult,
  evaluableParticipants,
  findTrainingSession,
  getTrainingEvaluation,
  isEvaluationOpen,
  participantAttendance,
  setTrainingEvaluation,
} from '@/data/training';

export default function EvaluateParticipantScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ session?: string; participant?: string }>();
  const session = findTrainingSession(params.session);
  // Absent saigneurs of a recycling are not evaluable, even by direct link.
  const participant = evaluableParticipants(session).find((person) => person.id === params.participant);
  const existing = session && participant ? getTrainingEvaluation(session.id, participant.id) : undefined;
  const [answers, setAnswers] = useState<DrySchoolAnswers>(() => initialAnswers(existing?.answers));
  const [note, setNote] = useState(existing?.note ?? '');

  const isOpen = session ? isEvaluationOpen(session) : false;
  const isRecycling = session?.kind === 'recycling';

  function setAnswer(criterionId: DrySchoolCriterionId, value: DrySchoolCriterionResult) {
    setAnswers((current) => ({ ...current, [criterionId]: value }));
  }

  function save() {
    if (!session || !participant || !isOpen) return;
    setTrainingEvaluation(session.id, participant.id, { answers, note: note.trim() });
    router.back();
  }

  return (
    <TrainingPage
      eyebrow={isRecycling ? 'ÉVALUATION · RECYCLAGE' : 'ÉVALUATION · ÉCOLE SÈCHE'}
      title={participant?.name ?? (isRecycling ? 'Saigneur non évaluable' : 'Participant introuvable')}
      hint={session?.name}
      image={trainingBannerImage(session?.kind)}>
      {participant && session && isOpen ? (
        <CriteriaEvaluationForm
          answers={answers}
          onChangeAnswer={setAnswer}
          note={note}
          onChangeNote={setNote}
          hint={`Présent ${participantAttendance(session.id, participant.id)} / ${attendanceDayCount(session)} jours · activez les critères réussis.`}
          onSave={save}
        />
      ) : (
        <ThemedText themeColor="textSecondary">
          {participant && session ? 'L’évaluation n’est pas encore ouverte pour cette session.' : isRecycling
              ? 'Seuls les saigneurs présents au recyclage peuvent être évalués.'
              : 'Ce participant n’est pas disponible.'}
        </ThemedText>
      )}
    </TrainingPage>
  );
}
