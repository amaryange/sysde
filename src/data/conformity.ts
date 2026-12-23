import { PLANTATION_VISIT_SECTIONS } from '@/data/plantation-visits';
import { TRAINING_LOTS } from '@/data/training';

export type ConformitySession = {
  id: string;
  /** e.g. "1ère visite". */
  name: string;
  /** Last day for the visit, `YYYY-MM-DD`. */
  dueDate: string;
  /** Whether the conformity report has been established. Will come from the server. */
  reported: boolean;
};
export type ConformityPlantation = {
  id: string;
  name: string;
  planteur: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  sessions: readonly ConformitySession[];
};
export type ConformityVillage = { id: string; name: string; plantations: readonly ConformityPlantation[] };
export type ConformitySection = { id: string; name: string; lotName: string; villages: readonly ConformityVillage[] };

type PlantationSeed = Omit<ConformityPlantation, 'name' | 'radiusMeters'>;

function createSection(sectionId: string, village: { id: string; name: string }, seeds: readonly PlantationSeed[]): ConformitySection | null {
  const section = PLANTATION_VISIT_SECTIONS.find((item) => item.id === sectionId);
  const lot = TRAINING_LOTS.find((item) => item.id === sectionId);
  if (!section || !lot) return null;

  const plantations = seeds.flatMap((seed) => {
    const plantation = section.plantations.find((item) => item.id === seed.id);
    return plantation ? [{ ...seed, name: plantation.name.replaceAll('_', ' '), radiusMeters: 250 }] : [];
  });
  return { id: section.id, name: section.name, lotName: lot.name, villages: [{ ...village, plantations }] };
}

/**
 * Demonstration data. Blonde and Koffi N'Dri sit on the GPS test points of
 * docs/test-gps.md, so the same emulator commands unlock them.
 */
export const CONFORMITY_SECTIONS: readonly ConformitySection[] = [
  createSection('modelis-01', { id: 'modelis', name: 'Modélis' }, [
    {
      id: 'plantation-blonde', planteur: 'KOUADIO Aya Blonde', latitude: 5.35, longitude: -4.09,
      sessions: [{ id: 'conformite-blonde-1', name: '1ère visite', dueDate: '2026-11-05', reported: false }],
    },
    {
      id: 'plantation-dylan-dab', planteur: 'DAB Dylan Serge', latitude: 5.354, longitude: -4.094,
      sessions: [{ id: 'conformite-dylan-1', name: '1ère visite', dueDate: '2026-10-10', reported: true }],
    },
  ]),
  createSection('kouassikro-02', { id: 'kouassikro', name: 'Kouassikro' }, [
    {
      id: 'plantation-koffi-ndri', planteur: 'KOFFI N’Dri Paul', latitude: 5.36, longitude: -4.10,
      sessions: [{ id: 'conformite-koffi-1', name: '1ère visite', dueDate: '2026-11-12', reported: false }],
    },
    {
      id: 'plantation-amani-yao', planteur: 'AMANI Yao Bernard', latitude: 5.364, longitude: -4.104,
      sessions: [
        { id: 'conformite-amani-1', name: '1ère visite', dueDate: '2026-09-30', reported: true },
        { id: 'conformite-amani-2', name: '2e visite', dueDate: '2026-11-20', reported: false },
      ],
    },
  ]),
].filter((section): section is ConformitySection => section !== null);

const access = new Map<string, number>();

export function findConformitySection(id?: string) { return CONFORMITY_SECTIONS.find((section) => section.id === id); }
export function findConformityVillage(sectionId?: string, villageId?: string) {
  return findConformitySection(sectionId)?.villages.find((village) => village.id === villageId);
}
export function findConformitySession(sessionId?: string) {
  for (const section of CONFORMITY_SECTIONS) for (const village of section.villages) for (const plantation of village.plantations) {
    const session = plantation.sessions.find((item) => item.id === sessionId);
    if (session) return { section, village, plantation, session };
  }
  return undefined;
}

/** Grant expires so a previous GPS fix cannot unlock a later visit indefinitely. */
export function grantConformityAccess(sessionId: string) { access.set(sessionId, Date.now() + 5 * 60_000); }
export function hasConformityAccess(sessionId: string) { return (access.get(sessionId) ?? 0) > Date.now(); }
