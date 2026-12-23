import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { CriteriaEvaluationForm, initialAnswers } from '@/components/criteria-evaluation-form';
import { InSituAccessRequired } from '@/components/in-situ-access-required';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { IN_SITU_BANNER_IMAGE } from '@/constants/illustrations';
import { findInSituSession, getInSituEvaluation, hasInSituAccess, getInSituPresence, refreshInSituAccess, setInSituEvaluation } from '@/data/in-situ';
import { type DrySchoolAnswers, type DrySchoolCriterionId, type DrySchoolCriterionResult } from '@/data/training';

export default function InSituEvaluateScreen() {
  const router = useRouter();
  const { session: sessionParam, saigneur: saigneurParam } = useLocalSearchParams<{ session?: string; saigneur?: string }>();
  const data = useMemo(() => findInSituSession(sessionParam), [sessionParam]);
  const sessionId = data?.session.id ?? '';
  const person = data?.session.saigneurs.find((item) => item.id === saigneurParam);
  const existing = data && person ? getInSituEvaluation(data.session.id, person.id) : undefined;
  const [allowed, setAllowed] = useState(() => hasInSituAccess(sessionId));
  const [answers, setAnswers] = useState<DrySchoolAnswers>(() => initialAnswers(existing?.answers));
  const [note, setNote] = useState(existing?.note ?? '');

  useFocusEffect(useCallback(() => {
    setAllowed(hasInSituAccess(sessionId));
  }, [sessionId]));

  function setAnswer(criterionId: DrySchoolCriterionId, value: DrySchoolCriterionResult) {
    setAnswers((current) => ({ ...current, [criterionId]: value }));
  }

  function save() {
    if (!data || !person) return;
    if (!refreshInSituAccess(data.session.id)) { setAllowed(false); return; }
    if (!getInSituPresence(data.session.id, person.id)) return;
    setInSituEvaluation(data.session.id, person.id, { answers, note: note.trim() });
    router.back();
  }

  return (
    <TrainingPage eyebrow="ÉVALUATION · IN SITU" title={person?.name ?? 'Saigneur introuvable'} hint={data?.session.name} image={IN_SITU_BANNER_IMAGE}>
      {data && person ? allowed ? getInSituPresence(data.session.id, person.id) ? (
        <CriteriaEvaluationForm
          answers={answers}
          onChangeAnswer={setAnswer}
          note={note}
          onChangeNote={setNote}
          hint="Présent ce jour · activez les critères réussis."
          onSave={save}
        />
      ) : (
        <ThemedText themeColor="textSecondary">Seuls les saigneurs présents sont évalués : pointez ce saigneur présent avant de l’évaluer.</ThemedText>
      ) : <InSituAccessRequired /> : (
        <ThemedText themeColor="textSecondary">Ce saigneur n’est pas disponible.</ThemedText>
      )}
    </TrainingPage>
  );
}
