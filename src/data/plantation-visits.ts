export type PlantationVisit = {
  id: string;
  name: string;
  percent: number;
  dateFin?: string;
  creationYear?: string;
  plantationType?: string;
  geoNumber?: string;
};

export type PlantationVisitSection = {
  id: string;
  name: string;
  shortName: string;
  plantations: readonly PlantationVisit[];
};

/**
 * Temporary visit data shared by the list and its detail screen. Keeping one
 * source prevents a selected plantation from showing different information on
 * the two screens while the API integration is still being connected.
 */
export const PLANTATION_VISIT_SECTIONS: readonly PlantationVisitSection[] = [
  {
    id: 'modelis-01',
    name: 'SECTION-MODELIS-01',
    shortName: 'MODELIS-01',
    plantations: [
      {
        id: 'plantation-blonde',
        name: 'PLANTATION BLONDE',
        percent: 100,
        plantationType: 'Hévéa',
        geoNumber: 'GEO-0231',
      },
      {
        id: 'plantation-dylan-dab',
        name: 'PLANTATION DYLAN DAB',
        percent: 0,
        dateFin: '15 septembre 2025',
        plantationType: 'Hévéa',
      },
      {
        id: 'plantation-esmel-akpa',
        name: 'PLANTATION ESMEL AKPA',
        percent: 0,
        dateFin: '30 août 2023',
        plantationType: 'Hévéa',
      },
      {
        id: 'plantation-bonprix',
        name: 'PLANTATION_BONPRIX',
        percent: 0,
        dateFin: '10 octobre 2025',
        plantationType: 'Hévéa',
      },
    ],
  },
  {
    id: 'kouassikro-02',
    name: 'SECTION-KOUASSIKRO-02',
    shortName: 'KOUASSIKRO-02',
    plantations: [
      {
        id: 'plantation-koffi-ndri',
        name: 'PLANTATION KOFFI NDRI',
        percent: 60,
        dateFin: '18 septembre 2025',
        plantationType: 'Hévéa',
      },
      {
        id: 'plantation-amani-yao',
        name: 'PLANTATION AMANI YAO',
        percent: 0,
        dateFin: '22 septembre 2025',
        plantationType: 'Hévéa',
      },
      {
        id: 'plantation-akissi',
        name: 'PLANTATION AKISSI',
        percent: 100,
        plantationType: 'Hévéa',
      },
    ],
  },
  {
    id: 'aboude-03',
    name: 'SECTION-ABOUDE-03',
    shortName: 'ABOUDÉ-03',
    plantations: [
      {
        id: 'plantation-konan',
        name: 'PLANTATION KONAN',
        percent: 0,
        dateFin: '25 septembre 2025',
        plantationType: 'Hévéa',
      },
      {
        id: 'plantation-brou-kouame',
        name: 'PLANTATION BROU KOUAME',
        percent: 100,
        plantationType: 'Hévéa',
      },
    ],
  },
] as const;

export function findPlantationVisit(sectionId?: string, plantationId?: string) {
  const requestedSection = PLANTATION_VISIT_SECTIONS.find((section) => section.id === sectionId);
  const section =
    requestedSection ??
    PLANTATION_VISIT_SECTIONS.find((item) =>
      item.plantations.some((plantation) => plantation.id === plantationId),
    );

  return {
    section,
    plantation: section?.plantations.find((item) => item.id === plantationId),
  };
}
