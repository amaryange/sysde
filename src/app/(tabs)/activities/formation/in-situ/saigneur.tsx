import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { InSituAccessRequired } from '@/components/in-situ-access-required';
import { PresenceRow } from '@/components/presence-row';
import { PresenceSummary } from '@/components/presence-summary';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { IN_SITU_BANNER_IMAGE } from '@/constants/illustrations';
import {
  findInSituSession,
  getInSituPresence,
  hasInSituAccess,
  hasInSituStarted,
  refreshInSituAccess,
  setInSituPresence,
} from '@/data/in-situ';
import { formatLongDate, parseCalendarDate } from '@/lib/date';

export default function InSituSaigneurScreen() {
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const data = useMemo(() => findInSituSession(sessionParam), [sessionParam]);
  const session = data?.session;
  const sessionId = session?.id ?? '';
  const people = session?.saigneurs ?? [];

  const [allowed, setAllowed] = useState(() => hasInSituAccess(sessionId));
  // A toggle has two states, so an unmarked saigneur reads as absent.
  const [presence, setPresence] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(people.map((person) => [person.id, getInSituPresence(sessionId, person.id)])),
  );
  const presentCount = people.filter((person) => presence[person.id]).length;

  useFocusEffect(useCallback(() => {
    setAllowed(hasInSituAccess(sessionId));
  }, [sessionId]));

  function markPresence(saigneurId: string, present: boolean) {
    if (!session) return;
    if (!refreshInSituAccess(session.id)) { setAllowed(false); return; }
    setInSituPresence(session.id, saigneurId, present);
    setPresence((current) => ({ ...current, [saigneurId]: present }));
  }

  function markEveryone(present: boolean) {
    people.forEach((person) => markPresence(person.id, present));
  }

  return (
    <TrainingPage eyebrow={session?.name.toUpperCase() ?? 'PERFECTIONNEMENT IN SITU'} title="Liste de présence" hint={data?.plantation.name} image={IN_SITU_BANNER_IMAGE}>
      {session ? !allowed ? <InSituAccessRequired /> : hasInSituStarted(session) ? (
        <>
          <PresenceSummary
            title="Feuille de présence"
            context={formatLongDate(parseCalendarDate(session.date))}
            presentCount={presentCount}
            total={people.length}
            onMarkEveryone={markEveryone}
          />

          {people.map((person) => (
            <PresenceRow
              key={person.id}
              name={person.name}
              reference={person.reference}
              present={presence[person.id] ?? false}
              onToggle={() => markPresence(person.id, !presence[person.id])}
              accessibilityLabel={`${person.name}, présent`}
            />
          ))}
        </>
      ) : (
        <ThemedText themeColor="textSecondary">La liste de présence s’ouvrira le jour du perfectionnement.</ThemedText>
      ) : (
        <ThemedText themeColor="textSecondary">Cette session n’est pas disponible.</ThemedText>
      )}
    </TrainingPage>
  );
}
