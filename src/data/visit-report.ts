/**
 * The "Rapport de visite de plantation d'hévéa" (FIRCA · SAPH · APROMAC form),
 * block by block. Every field is one of:
 *
 * - pre-filled: already known (plantation record, previous visits, signed-in
 *   agent) and shown read-only or as an editable default;
 * - automatic: captured by the device (clock, GPS) or computed;
 * - entered: filled by the agent during the visit.
 *
 * Reports live in memory like the rest of the prototype's business data.
 */

import type { AgentAccount } from '@/data/demo-accounts';
import { findPlantationVisit } from '@/data/plantation-visits';
import { formatClockTime, toCalendarDate } from '@/lib/date';

// ---------------------------------------------------------------------------
// Constats: the 42 criteria of section III, in the form's order.
// ---------------------------------------------------------------------------

/** Bon (B), Mauvais (M), or not applicable, which the paper form lacks. */
export type Rating = 'good' | 'bad' | 'na';

export type ConstatCriterion = { id: string; label: string };
export type ConstatGroup = { id: string; label: string; criteria: readonly ConstatCriterion[] };

function group(id: string, label: string, criteria: readonly [string, string][]): ConstatGroup {
  return { id, label, criteria: criteria.map(([key, text]) => ({ id: `${id}.${key}`, label: text })) };
}

export const CONSTAT_GROUPS: readonly ConstatGroup[] = [
  group('entretien', 'Entretien CNER/CER', [
    ['nettoyage', 'Nettoyage général'],
    ['ligne', 'Entretien ligne'],
    ['interligne', 'Entretien interligne'],
    ['rejet', 'Coupe rejet'],
    ['cuvettes', 'Confection cuvettes'],
    ['fumure', 'Fumure'],
    ['fomes-detection', 'Détection Fomès'],
    ['fomes-traitement', 'Traitement Fomès'],
  ]),
  group('preparation', 'Préparation saignée', [
    ['mensuration', 'Mensuration / Inventaire'],
    ['panneaux', 'Choix des panneaux'],
    ['tracage', 'Traçage'],
    ['reperes', 'Repères'],
    ['ouvertures', 'Ouvertures'],
    ['equipements', 'Équipements'],
  ]),
  group('qualite', 'Qualité saignée', [
    ['profondeur', 'Profondeur'],
    ['blessure', 'Blessure'],
    ['consommation', 'Consommation'],
    ['pente', 'Pente'],
    ['proprete', 'Propreté / Discipline'],
  ]),
  group('positionnement', 'Positionnement équipements arbres / parcelle', [
    ['support', 'Support'],
    ['collier', 'Collier'],
    ['gouttiere', 'Gouttière'],
    ['tasses', 'Tasses'],
    ['table', 'Table / Claie / Bâche'],
  ]),
  group('equipement-saigneurs', 'Équipement saigneurs', [
    ['couteau', 'Couteau / Gouge'],
    ['pierre', 'Pierre à aiguiser'],
    ['sac', 'Sac sernamby'],
    ['pinceau', 'Pinceau'],
    ['pate', 'Pâte cicatrisante'],
    ['guide', 'Guide latex'],
  ]),
  group('equipement-chef', 'Équipement chef / régisseur', [
    ['couteau', 'Couteau / Gouge'],
    ['pierre', 'Pierre à aiguiser'],
    ['reglette', 'Réglette'],
    ['poincon', 'Poinçon'],
    ['craie', 'Craie'],
  ]),
  group('stimulation', 'Stimulation', [
    ['programme', 'Programme'],
    ['produit', 'Produit'],
    ['preparation', 'Préparation'],
    ['application', 'Application'],
  ]),
  group('matiere', 'Qualité matière première', [
    ['fonds-tasse', 'Fonds de tasse oxydés'],
    ['saignee-cumulee', 'Saignée cumulée'],
    ['contaminant', 'Contaminant'],
  ]),
];

const CRITERIA = CONSTAT_GROUPS.flatMap((item) =>
  item.criteria.map((criterion) => ({ ...criterion, group: item })),
);

export function findCriterion(criterionId: string) {
  return CRITERIA.find((criterion) => criterion.id === criterionId);
}

/** The constat line a "Mauvais" criterion seeds in the recommendations. */
export function criterionConstat(criterionId: string) {
  const criterion = findCriterion(criterionId);
  return criterion ? `${criterion.group.label} — ${criterion.label}` : criterionId;
}

// ---------------------------------------------------------------------------
// Report model
// ---------------------------------------------------------------------------

/** A hand-drawn signature: SVG path data in the pad's own coordinate space. */
export type Signature = {
  paths: readonly string[];
  width: number;
  height: number;
  /** Epoch ms. Doubles as the "date" next to the planter's signature. */
  signedAt: number;
};

export type Coordinates = {
  /** Longitude, decimal degrees. */
  x: number;
  /** Latitude, decimal degrees. */
  y: number;
  /** Altitude in metres; the device may not report one. */
  z: number | null;
  accuracy: number | null;
};

export type ReportHeader = {
  /** Automatic. */
  reportNumber: string;
  /** Automatic, `YYYY-MM-DD`. */
  visitDate: string;
  /** Automatic, `HH:MM`, when the report is opened on site. */
  startTime: string;
  /** Pre-filled, read-only. */
  sector: string;
  lot: string;
  section: string;
  village: string;
  /** Pre-filled, correctable. */
  planterName: string;
  planterMatricule: string;
  planterContact: string;
  /** Entered. */
  resident: boolean | null;
  /** Automatic (GPS). */
  coordinates: Coordinates | null;
};

/**
 * One row of section I. Numbers stay strings while they are being typed.
 * Every field is editable: known parcels start from the plantation record,
 * parcels the agent adds start blank.
 */
export type Parcel = {
  id: string;
  label: string;
  creationYear: string;
  areaHa: string;
  layout: string;
  density: string;
  clone: string;
  tappingStartYear: string;
  openingTappedTrees: string;
  aliveTrees: string;
  totalTappedTrees: string;
  tappingFrequency: string;
};

export type ScheduledVisit = {
  id: string;
  /** Rank in the list, kept in step by `numberVisits`. */
  number: number;
  /** `YYYY-MM-DD`, or empty while not set. */
  plannedDate: string;
  /** `YYYY-MM-DD`, or empty while the visit has not taken place. */
  doneDate: string;
};

/** Section II. Every value is entered by hand; known dates start pre-filled. */
export type VisitProgramme = {
  /** As many visits as the agent records; at least one. */
  visits: readonly ScheduledVisit[];
  tapperNeed: string;
};

/** A blank visit row the agent fills in. */
export function createEmptyVisit(): ScheduledVisit {
  return { id: `visite-${Date.now()}`, number: 0, plannedDate: '', doneDate: '' };
}

/** Numbers follow the row order, so removing a visit closes the gap. */
export function numberVisits(visits: readonly ScheduledVisit[]): ScheduledVisit[] {
  return visits.map((visit, index) => ({ ...visit, number: index + 1 }));
}

export type ReportConstats = {
  ratings: Readonly<Record<string, Rating>>;
  /** Entered, `YYYY-MM-DD` or empty. */
  tappingStartDate: string;
  /** "Marquage passage": where the controller stopped. */
  passMark: { line: string; treeFrom: string; treeTo: string };
};

export type RecommendationFields = { causes: string; actionPlan: string; responsible: string };
export type FreeRecommendation = RecommendationFields & { id: string; constat: string };

export type ReportRecommendations = {
  /**
   * Keyed by criterion. Only the criteria currently rated "Mauvais" are shown
   * and exported; the others are kept so flipping a rating back and forth
   * never throws away what the agent wrote.
   */
  fromConstats: Readonly<Record<string, RecommendationFields>>;
  /** Added by hand, for a constat outside the grid. */
  free: readonly FreeRecommendation[];
};

export type ReportClosing = {
  reporter: { name: string; role: string; contact: string; signature: Signature | null };
  planter: { name: string; quality: string; contact: string; signature: Signature | null };
  planterPresent: boolean | null;
  tapperPresent: boolean | null;
  /** `YYYY-MM-DD`. Pre-filled with the next planned visit. */
  nextVisitDate: string;
  receptionPlace: string;
  /** Controller's visa: signed on the device, during or after the visit. */
  visa: { name: string; signature: Signature | null };
  /** Automatic, `HH:MM`, at submission. */
  endTime: string | null;
};

/** draft → submitted (read-only) → visaed (controller has signed). */
export type ReportStatus = 'draft' | 'submitted' | 'visaed';

export type VisitReport = {
  plantationId: string;
  sectionId: string;
  status: ReportStatus;
  submittedAt: number | null;
  header: ReportHeader;
  parcels: readonly Parcel[];
  programme: VisitProgramme;
  constats: ReportConstats;
  recommendations: ReportRecommendations;
  closing: ReportClosing;
};

// ---------------------------------------------------------------------------
// Blocks and their completeness
// ---------------------------------------------------------------------------

export const REPORT_BLOCKS = [
  { id: 'header', label: 'En-tête' },
  { id: 'physical', label: 'Données physiques' },
  { id: 'programme', label: 'Programme de visite' },
  { id: 'constats', label: 'Constats' },
  { id: 'recommendations', label: 'Recommandations' },
  { id: 'closing', label: 'Clôture' },
] as const;

export type ReportBlockId = (typeof REPORT_BLOCKS)[number]['id'];

const filled = (value: string) => value.trim().length > 0;

/** Criteria rated "Mauvais", in the form's order. */
export function badCriteria(report: VisitReport) {
  return CRITERIA.filter((criterion) => report.constats.ratings[criterion.id] === 'bad');
}

export function ratedCount(report: VisitReport, groupId?: string) {
  return CRITERIA.filter(
    (criterion) => (!groupId || criterion.group.id === groupId) && report.constats.ratings[criterion.id],
  ).length;
}

export const CRITERIA_COUNT = CRITERIA.length;

/** What is still missing in a block; an empty list means the block is complete. */
export function blockIssues(report: VisitReport, block: ReportBlockId): string[] {
  const issues: string[] = [];
  switch (block) {
    case 'header': {
      const { header } = report;
      if (!filled(header.planterName)) issues.push('Nom du planteur');
      if (header.resident === null) issues.push('Planteur résident');
      if (!header.coordinates) issues.push('Coordonnées GPS');
      break;
    }
    case 'physical':
      if (report.parcels.length === 0) issues.push('Au moins une parcelle');
      for (const parcel of report.parcels) {
        const missing = PARCEL_FIELDS.filter((field) => !filled(parcel[field.key]));
        // A blank new row would flood the notice: name up to two fields, then count.
        if (missing.length > 2) issues.push(`${parcel.label} : ${missing.length} champs`);
        else for (const field of missing) issues.push(`${parcel.label} : ${field.label.toLowerCase()}`);
      }
      break;
    case 'programme': {
      const { visits, tapperNeed } = report.programme;
      if (visits.length === 0) issues.push('Au moins une visite');
      // The done date stays optional: a planned visit may not have happened yet.
      for (const visit of visits) {
        if (!filled(visit.plannedDate)) issues.push(`Visite ${visit.number} : date prévue`);
      }
      if (!filled(tapperNeed)) issues.push('Besoin en saigneurs');
      break;
    }
    case 'constats': {
      const missing = CRITERIA_COUNT - ratedCount(report);
      if (missing > 0) issues.push(`${missing} critère${missing > 1 ? 's' : ''} à apprécier`);
      break;
    }
    case 'recommendations': {
      for (const criterion of badCriteria(report)) {
        const fields = report.recommendations.fromConstats[criterion.id];
        if (!fields || !filled(fields.causes) || !filled(fields.actionPlan) || !filled(fields.responsible)) {
          issues.push(criterion.label);
        }
      }
      for (const item of report.recommendations.free) {
        if (!filled(item.constat) || !filled(item.actionPlan) || !filled(item.responsible)) {
          issues.push(item.constat || 'Recommandation ajoutée');
        }
      }
      break;
    }
    case 'closing': {
      const { closing } = report;
      if (!closing.reporter.signature) issues.push('Signature du rapporteur');
      if (!filled(closing.planter.name)) issues.push('Nom du planteur ou représentant');
      if (!closing.planter.signature) issues.push('Signature du planteur ou représentant');
      if (closing.planterPresent === null) issues.push('Présence du planteur');
      if (closing.tapperPresent === null) issues.push('Présence du saigneur');
      if (!filled(closing.nextVisitDate)) issues.push('Date de la prochaine visite');
      if (!filled(closing.receptionPlace)) issues.push('Lieu de réception du rapport');
      break;
    }
  }
  return issues;
}

/** The paper row's columns, in order; all are required. */
export const PARCEL_FIELDS = [
  { key: 'creationYear', label: 'Année de création' },
  { key: 'areaHa', label: 'Superficie (ha)' },
  { key: 'layout', label: 'Dispositif' },
  { key: 'density', label: 'Densité (arbres/ha)' },
  { key: 'clone', label: 'Clone' },
  { key: 'tappingStartYear', label: 'Mise en saignée' },
  { key: 'openingTappedTrees', label: 'Arbres saignés à l’ouverture' },
  { key: 'aliveTrees', label: 'Arbres vivants' },
  { key: 'totalTappedTrees', label: 'Total arbres saignés' },
  { key: 'tappingFrequency', label: 'Fréquence de saignée' },
] as const satisfies readonly { key: Exclude<keyof Parcel, 'id' | 'label'>; label: string }[];

/** A blank parcel row the agent fills in. */
export function createEmptyParcel(): Parcel {
  return {
    id: `parcelle-${Date.now()}`,
    label: '',
    creationYear: '',
    areaHa: '',
    layout: '',
    density: '',
    clone: '',
    tappingStartYear: '',
    openingTappedTrees: '',
    aliveTrees: '',
    totalTappedTrees: '',
    tappingFrequency: '',
  };
}

/** Labels follow the row order, so removing a parcel closes the gap. */
export function numberParcels(parcels: readonly Parcel[]): Parcel[] {
  return parcels.map((parcel, index) => ({ ...parcel, label: `Parcelle ${index + 1}` }));
}

/** Sums of section I's TOTAL row; blanks and non-numbers count as zero. */
export function parcelTotals(parcels: readonly Parcel[]) {
  const sum = (pick: (parcel: Parcel) => string) =>
    parcels.reduce((total, parcel) => total + (Number(pick(parcel).replace(',', '.')) || 0), 0);
  return {
    areaHa: sum((parcel) => parcel.areaHa),
    aliveTrees: sum((parcel) => parcel.aliveTrees),
    openingTappedTrees: sum((parcel) => parcel.openingTappedTrees),
    totalTappedTrees: sum((parcel) => parcel.totalTappedTrees),
  };
}

// ---------------------------------------------------------------------------
// Pre-filled plantation records (demonstration data until the API is wired)
// ---------------------------------------------------------------------------

type PlantationRecord = {
  village: string;
  planterName: string;
  planterMatricule: string;
  planterContact: string;
  parcels: readonly Omit<Parcel, 'id' | 'label' | 'aliveTrees' | 'totalTappedTrees' | 'tappingFrequency'>[];
  /** Planned dates of the five-visit cycle. */
  plannedVisits: readonly string[];
  /** How many of them have already taken place. */
  visitsDone: number;
};

const SECTION_RECORDS: Record<string, { sector: string; lot: string }> = {
  'modelis-01': { sector: 'ABIDJAN', lot: 'Lot Modélis 01' },
  'kouassikro-02': { sector: 'ABIDJAN', lot: 'Lot Kouassikro 02' },
  'aboude-03': { sector: 'AGBOVILLE', lot: 'Lot Aboudé 03' },
};

const CYCLE_2026 = ['2026-02-10', '2026-04-14', '2026-07-07', '2026-10-06', '2026-12-15'];

const PLANTATION_RECORDS: Record<string, PlantationRecord> = {
  'plantation-blonde': {
    village: 'Modélis',
    planterName: 'KOUASSI Blonde',
    planterMatricule: 'APR-01-00231',
    planterContact: '07 08 12 34 56',
    parcels: [
      { creationYear: '2012', areaHa: '4,5', layout: '7 × 3 m', density: '476', clone: 'GT 1', tappingStartYear: '2019', openingTappedTrees: '1980' },
      { creationYear: '2016', areaHa: '2', layout: '7 × 2,5 m', density: '571', clone: 'PB 217', tappingStartYear: '2023', openingTappedTrees: '1050' },
    ],
    plannedVisits: CYCLE_2026,
    visitsDone: 4,
  },
  'plantation-dylan-dab': {
    village: 'Modélis',
    planterName: 'DABO Dylan',
    planterMatricule: 'APR-01-00412',
    planterContact: '05 44 21 09 87',
    parcels: [
      { creationYear: '2014', areaHa: '3', layout: '7 × 3 m', density: '476', clone: 'IRCA 41', tappingStartYear: '2021', openingTappedTrees: '1320' },
    ],
    plannedVisits: CYCLE_2026,
    visitsDone: 3,
  },
};

/** Fallback record so every plantation of the demo list can be reported on. */
function genericRecord(plantationName: string, sectionName: string): PlantationRecord {
  const owner = plantationName.replace(/^PLANTATION[_ ]/, '').replaceAll('_', ' ');
  return {
    village: sectionName,
    planterName: owner,
    planterMatricule: '',
    planterContact: '',
    parcels: [
      { creationYear: '2015', areaHa: '3', layout: '7 × 3 m', density: '476', clone: 'GT 1', tappingStartYear: '2022', openingTappedTrees: '1300' },
    ],
    plannedVisits: CYCLE_2026,
    visitsDone: 2,
  };
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

const reports = new Map<string, VisitReport>();

const pad = (value: number) => String(value).padStart(2, '0');

function reportNumber(plantationId: string, date: Date) {
  // Stable per plantation and day; the server will assign the real sequence.
  let hash = 0;
  for (const char of plantationId) hash = (hash * 31 + char.charCodeAt(0)) % 10_000;
  return `RV${date.getFullYear() % 100}${pad(date.getMonth() + 1)}${pad(date.getDate())}${String(hash).padStart(4, '0')}`;
}

function createDraft(plantationId: string, sectionId: string, agent: AgentAccount | null): VisitReport | null {
  const { section, plantation } = findPlantationVisit(sectionId, plantationId);
  if (!section || !plantation) return null;

  const record = PLANTATION_RECORDS[plantation.id] ?? genericRecord(plantation.name, section.shortName);
  const sectionRecord = SECTION_RECORDS[section.id] ?? { sector: agent?.sector ?? '', lot: '' };
  const now = new Date();
  const today = toCalendarDate(now);
  const currentVisit = Math.min(record.visitsDone + 1, record.plannedVisits.length);

  return {
    plantationId: plantation.id,
    sectionId: section.id,
    status: 'draft',
    submittedAt: null,
    header: {
      reportNumber: reportNumber(plantation.id, now),
      visitDate: today,
      startTime: formatClockTime(now),
      sector: sectionRecord.sector,
      lot: sectionRecord.lot,
      section: section.name,
      village: record.village,
      planterName: record.planterName,
      planterMatricule: record.planterMatricule,
      planterContact: record.planterContact,
      resident: null,
      coordinates: null,
    },
    parcels: record.parcels.map((parcel, index) => ({
      ...parcel,
      id: `parcelle-${index + 1}`,
      label: `Parcelle ${index + 1}`,
      aliveTrees: '',
      totalTappedTrees: '',
      tappingFrequency: '',
    })),
    programme: {
      visits: record.plannedVisits.map((plannedDate, index) => ({
        id: `visite-${index + 1}`,
        number: index + 1,
        plannedDate,
        doneDate:
          index < record.visitsDone ? plannedDate : index + 1 === currentVisit ? today : '',
      })),
      tapperNeed: '',
    },
    constats: { ratings: {}, tappingStartDate: '', passMark: { line: '', treeFrom: '', treeTo: '' } },
    recommendations: { fromConstats: {}, free: [] },
    closing: {
      reporter: {
        name: agent?.name ?? '',
        role: agent?.roleLabel ?? '',
        contact: agent?.username ?? '',
        signature: null,
      },
      planter: { name: record.planterName, quality: 'Planteur', contact: record.planterContact, signature: null },
      planterPresent: null,
      tapperPresent: null,
      nextVisitDate: record.plannedVisits[currentVisit] ?? '',
      receptionPlace: '',
      visa: { name: '', signature: null },
      endTime: null,
    },
  };
}

/** A believable stroke for the demonstration reports already submitted. */
const DEMO_SIGNATURE: Signature = {
  paths: ['M20 70 C 40 20, 60 20, 70 60 S 100 100, 120 50 S 160 10, 180 60 L 220 55 M150 80 L 260 78'],
  width: 280,
  height: 120,
  signedAt: Date.parse('2026-10-06T11:20:00'),
};

/**
 * The plantations the visit list shows as done get a submitted report, so the
 * read-only view and the controller's visa can be tried without a full entry.
 */
function createSubmittedDemo(draft: VisitReport): VisitReport {
  const ratings: Record<string, Rating> = {};
  for (const criterion of CRITERIA) ratings[criterion.id] = 'good';
  ratings['entretien.interligne'] = 'bad';
  ratings['equipement-saigneurs.pate'] = 'bad';
  ratings['stimulation.programme'] = 'na';
  ratings['stimulation.produit'] = 'na';
  ratings['stimulation.preparation'] = 'na';
  ratings['stimulation.application'] = 'na';

  return {
    ...draft,
    status: 'submitted',
    submittedAt: DEMO_SIGNATURE.signedAt,
    header: {
      ...draft.header,
      startTime: '08h40',
      resident: true,
      coordinates: { x: -4.0905, y: 5.3501, z: 38, accuracy: 6 },
    },
    parcels: draft.parcels.map((parcel) => ({
      ...parcel,
      aliveTrees: String(Math.round(Number(parcel.openingTappedTrees) * 1.04)),
      totalTappedTrees: parcel.openingTappedTrees,
      tappingFrequency: 'd/4',
    })),
    programme: { ...draft.programme, tapperNeed: '1' },
    constats: { ratings, tappingStartDate: '2026-03-02', passMark: { line: '12', treeFrom: '1', treeTo: '40' } },
    recommendations: {
      fromConstats: {
        'entretien.interligne': {
          causes: 'Interligne envahi après les pluies',
          actionPlan: 'Rabattage de l’interligne sous 15 jours',
          responsible: 'Planteur',
        },
        'equipement-saigneurs.pate': {
          causes: 'Stock de pâte cicatrisante épuisé',
          actionPlan: 'Réapprovisionner avant la prochaine saignée',
          responsible: 'Chef / régisseur',
        },
      },
      free: [],
    },
    closing: {
      ...draft.closing,
      reporter: { ...draft.closing.reporter, signature: DEMO_SIGNATURE },
      planter: { ...draft.closing.planter, signature: DEMO_SIGNATURE },
      planterPresent: true,
      tapperPresent: true,
      receptionPlace: 'Domicile du planteur',
      endTime: '11h20',
    },
  };
}

/** The plantation's report, created and pre-filled on first access. */
export function getVisitReport(plantationId: string, sectionId: string, agent: AgentAccount | null) {
  const existing = reports.get(plantationId);
  if (existing) return existing;

  const draft = createDraft(plantationId, sectionId, agent);
  if (!draft) return null;
  const { plantation } = findPlantationVisit(sectionId, plantationId);
  const report = (plantation?.percent ?? 0) >= 100 ? createSubmittedDemo(draft) : draft;
  reports.set(plantationId, report);
  return report;
}

/** The report if one exists, without creating it. */
export function peekVisitReport(plantationId: string) {
  return reports.get(plantationId);
}

export function saveVisitReport(report: VisitReport) {
  reports.set(report.plantationId, report);
}

/** Locks the report; the controller's visa may still be added afterwards. */
export function submitVisitReport(report: VisitReport, now = new Date()): VisitReport {
  return {
    ...report,
    status: report.closing.visa.signature ? 'visaed' : 'submitted',
    submittedAt: now.getTime(),
    closing: { ...report.closing, endTime: formatClockTime(now) },
  };
}

/** Whether the report is still being entered. */
export const isReportEditable = (report: VisitReport) => report.status === 'draft';
