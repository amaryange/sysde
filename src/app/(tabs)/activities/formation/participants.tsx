import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { toast } from 'sonner-native';

import { AttendanceDayStrip } from '@/components/attendance-day-strip';
import { PresenceRow } from '@/components/presence-row';
import { PresenceSummary } from '@/components/presence-summary';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { TrainingPage } from '@/components/training-page';
import { trainingBannerImage } from '@/constants/illustrations';
import {
  attendanceDayCount,
  attendanceDays,
  findTrainingSession,
  getTrainingPresence,
  isAttendanceSubmitted,
  reachedAttendanceDay,
  setTrainingPresence,
  submitAttendance,
  type TrainingParticipant,
  type TrainingSession,
  trainingParticipants,
} from '@/data/training';
import { formatLongDate } from '@/lib/date';

function presenceFor(session: TrainingSession, day: number, participants: readonly TrainingParticipant[]) {
  return Object.fromEntries(participants.map((person) => [person.id, getTrainingPresence(session.id, day, person.id)]));
}

export default function TrainingParticipantsScreen() {
  const { session: sessionParam } = useLocalSearchParams<{ session?: string }>();
  const session = findTrainingSession(sessionParam);
  const participants = trainingParticipants(session);
  const reachedDay = session ? reachedAttendanceDay(session) : 0;
  const days = session ? attendanceDays(session) : [];

  const [day, setDay] = useState(Math.max(1, reachedDay));
  // A toggle has two states, so an unmarked participant reads as absent: the
  // agent switches on whoever is there, rather than answering for everyone.
  const [presence, setPresence] = useState<Record<string, boolean>>(() =>
    session ? presenceFor(session, day, participants) : {},
  );
  const presentCount = participants.filter((person) => presence[person.id]).length;
  const selectedDate = days[day - 1]?.date;
  const isRecycling = session?.kind === 'recycling';
  const [isSubmitted, setIsSubmitted] = useState(() => (session ? isAttendanceSubmitted(session.id, day) : false));

  function selectDay(nextDay: number) {
    if (!session) return;
    setDay(nextDay);
    setPresence(presenceFor(session, nextDay, participants));
    setIsSubmitted(isAttendanceSubmitted(session.id, nextDay));
  }

  function markPresence(participantId: string, present: boolean) {
    if (!session || isSubmitted) return;
    setTrainingPresence(session.id, day, participantId, present);
    setPresence((current) => ({ ...current, [participantId]: present }));
  }

  function markEveryone(present: boolean) {
    participants.forEach((person) => markPresence(person.id, present));
  }

  function confirmSubmit() {
    if (!session) return;
    const absentCount = participants.length - presentCount;
    Alert.alert(
      `Valider la présence du jour ${day}`,
      `${presentCount} présent${presentCount > 1 ? 's' : ''}, ${absentCount} absent${absentCount > 1 ? 's' : ''}. `
        + 'Une fois validée, la liste ne pourra plus être modifiée.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Valider',
          onPress: () => {
            submitAttendance(session.id, day);
            setIsSubmitted(true);
            toast.success(`Présence du jour ${day} validée`);
          },
        },
      ],
    );
  }

  return (
    <TrainingPage
      eyebrow={session?.name.toUpperCase() ?? 'FORMATION'}
      title="Liste de présence"
      hint={isRecycling ? 'Recyclage · seuls les présents seront évalués' : 'École sèche'}
      image={trainingBannerImage(session?.kind)}>
      {session && reachedDay > 0 ? (
        <>
          <AttendanceDayStrip days={days} selectedDay={day} reachedDay={reachedDay} onSelectDay={selectDay} />

          <PresenceSummary
            title={`Jour ${day} / ${attendanceDayCount(session)}`}
            context={selectedDate ? formatLongDate(selectedDate) : undefined}
            presentCount={presentCount}
            total={participants.length}
            onMarkEveryone={markEveryone}
            locked={isSubmitted}
          />

          {participants.map((person) => (
            <PresenceRow
              key={person.id}
              name={person.name}
              reference={person.reference}
              present={presence[person.id] ?? false}
              onToggle={() => markPresence(person.id, !presence[person.id])}
              accessibilityLabel={`${person.name}, présent le jour ${day}`}
              locked={isSubmitted}
            />
          ))}

          {!isSubmitted && (
            <PrimaryButton label={`Valider la présence du jour ${day}`} onPress={confirmSubmit} />
          )}
        </>
      ) : (
        <ThemedText themeColor="textSecondary">
          {session
            ? `La liste de présence s’ouvrira le premier jour ${isRecycling ? 'du recyclage' : 'de la formation'}.`
            : 'Cette session n’est pas disponible.'}
        </ThemedText>
      )}
    </TrainingPage>
  );
}
