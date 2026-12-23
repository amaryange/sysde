import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { PresenceRow } from '@/components/presence-row';
import { PresenceSummary } from '@/components/presence-summary';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { findPostControlMonitor, getPostControlPresence, setPostControlPresence } from '@/data/post-control';

export default function PostControlSaigneursScreen() {
  const { monitor: monitorParam } = useLocalSearchParams<{ monitor?: string }>();
  const monitor = findPostControlMonitor(monitorParam);
  const people = monitor?.saigneurs ?? [];

  // A toggle has two states, so an unmarked saigneur reads as absent.
  const [presence, setPresence] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(people.map((person) => [person.id, monitor ? getPostControlPresence(monitor.id, person.id) : false])),
  );
  const presentCount = people.filter((person) => presence[person.id]).length;

  function markPresence(saigneurId: string, present: boolean) {
    if (!monitor) return;
    setPostControlPresence(monitor.id, saigneurId, present);
    setPresence((current) => ({ ...current, [saigneurId]: present }));
  }

  function markEveryone(present: boolean) {
    people.forEach((person) => markPresence(person.id, present));
  }

  return (
    <TrainingPage eyebrow="CONTRÔLE POST-PERFECTIONNEMENT" title="Liste de présence" hint={monitor ? `${monitor.name} · ${monitor.lot}` : undefined}>
      {monitor ? (
        <>
          <PresenceSummary
            title="Feuille de présence"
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
        <ThemedText themeColor="textSecondary">Ce moniteur n’est pas disponible.</ThemedText>
      )}
    </TrainingPage>
  );
}
