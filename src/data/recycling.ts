import type { TrainingParticipant } from '@/data/training';

/** Saigneurs found failing during the plantation visits, recycled together. */
export type RecyclingGroup = { id: string; name: string; saigneurs: readonly TrainingParticipant[] };
export type RecyclingSection = { id: string; name: string; lotName: string; groups: readonly RecyclingGroup[] };
export type RecyclingMonitor = { id: string; name: string; sections: readonly RecyclingSection[] };

/**
 * Sample assignments for the recycling flow, pending the API. Kept free of
 * runtime imports from `training.ts`, which reads the groups back to list a
 * session's saigneurs.
 */
export const RECYCLING_MONITORS: readonly RecyclingMonitor[] = [
  {
    id: 'kouadio-serge',
    name: 'KOUADIO Serge',
    sections: [
      {
        id: 'modelis-01',
        name: 'SECTION-MODELIS-01',
        lotName: 'Lot Modélis 01',
        groups: [
          {
            id: 'modelis-01-groupe-1',
            name: 'Groupe 1',
            saigneurs: [
              { id: 'nguessan-valentin', name: 'N’GUESSAN Valentin', reference: '78-85-55-58' },
              { id: 'tanoh-yves', name: 'TANOH Yves', reference: '78-98-36-46' },
              { id: 'koffi-armand', name: 'KOFFI Armand', reference: '77-41-20-36' },
            ],
          },
          {
            id: 'modelis-01-groupe-2',
            name: 'Groupe 2',
            saigneurs: [
              { id: 'brou-felix', name: 'BROU Félix', reference: '75-12-48-90' },
              { id: 'yao-clement', name: 'YAO Clément', reference: '70-66-21-04' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'yapi-francois',
    name: 'YAPI François',
    sections: [
      {
        id: 'kouassikro-02',
        name: 'SECTION-KOUASSIKRO-02',
        lotName: 'Lot Kouassikro 02',
        groups: [
          {
            id: 'kouassikro-02-groupe-1',
            name: 'Groupe 1',
            saigneurs: [
              { id: 'kouame-lisette', name: 'KOUAMÉ Lisette', reference: '76-98-81-18' },
              { id: 'amani-jean', name: 'AMANI Jean', reference: '74-31-60-22' },
              { id: 'akissi-marie', name: 'AKISSI Marie', reference: '71-58-43-10' },
            ],
          },
        ],
      },
    ],
  },
];

export function findRecyclingMonitor(id?: string) {
  return RECYCLING_MONITORS.find((monitor) => monitor.id === id);
}

/** A group with the section and monitor it belongs to. */
export function findRecyclingGroup(groupId?: string) {
  for (const monitor of RECYCLING_MONITORS) {
    for (const section of monitor.sections) {
      const group = section.groups.find((item) => item.id === groupId);
      if (group) return { monitor, section, group };
    }
  }
  return undefined;
}
