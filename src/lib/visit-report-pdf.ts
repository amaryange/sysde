/**
 * The finished visit report, drawn as the paper "Rapport de visite de
 * plantation d'hévéa" (FIRCA · SAPH · APROMAC) and printed to an A4 PDF.
 *
 * The layout follows the form table for table, so a printed export can be
 * filed with, or read like, the paper ones. Logos are left as empty slots
 * until the files are supplied.
 */

import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import {
  badCriteria,
  CONSTAT_GROUPS,
  criterionConstat,
  parcelTotals,
  type ConstatGroup,
  type Rating,
  type Signature,
  type VisitReport,
} from '@/data/visit-report';

/** A4 portrait at 72 PPI, the unit `printToFileAsync` measures pages in. */
const A4 = { width: 595, height: 842 };

/** Rows the paper form prints even when empty, so a short report keeps its shape. */
const MIN_PARCEL_ROWS = 3;
const MIN_VISIT_COLUMNS = 5;
const MIN_RECOMMENDATION_ROWS = 6;

/** Columns of section III's grid: the widest group (Entretien) has eight. */
const CONSTAT_COLUMNS = 8;
/** Groups after Entretien share a narrower grid, with "Date de début de saignée" and "Marquage passage" beside it. */
const SIDE_GRID_COLUMNS = 6;

const RATING_LETTER: Record<Rating, string> = { good: 'B', bad: 'M', na: '—' };

const SIGNATURE_STROKE = 2.6;

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Escaped text, or the form's dotted blank. */
const text = (value: string | null | undefined) => (value && value.trim() ? escapeHtml(value.trim()) : '');

/** `YYYY-MM-DD` → `JJ/MM/AAAA`, as written on the form. */
function formDate(value: string | null | undefined) {
  if (!value) return '……/……/………';
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

/** `08h40` or `08:40` → `08 H 40 min`. */
function formTime(value: string | null | undefined) {
  if (!value) return '……… H ……… min';
  const [hours, minutes] = value.split(/[h:]/);
  return `${hours} H ${minutes} min`;
}

/** The form's OUI / NON pair with the chosen box crossed. */
const yesNo = (value: boolean | null, answer: boolean) => (value === answer ? '<span class="mark">X</span>' : '');

function signatureSvg(signature: Signature | null) {
  if (!signature) return '';
  const paths = signature.paths
    .map((d) => `<path d="${escapeHtml(d)}" fill="none" stroke="#000" stroke-width="${SIGNATURE_STROKE}" stroke-linecap="round" stroke-linejoin="round"/>`)
    .join('');
  return `<svg class="signature" viewBox="0 0 ${signature.width} ${signature.height}" preserveAspectRatio="xMidYMid meet">${paths}</svg>`;
}

const formatTotal = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(2).replace('.', ','));

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

function headerSection(report: VisitReport) {
  const { header } = report;
  const coordinates = header.coordinates;
  return `
  <div class="logos"><div class="logo"></div><div class="logo"></div><div class="logo"></div></div>
  <div class="title">RAPPORT DE VISITE DE PLANTATION D'HEVEA</div>

  <table class="grid identity">
    <colgroup><col style="width:24%"><col style="width:17%"><col style="width:17%"><col style="width:16%"><col style="width:10%"><col style="width:8%"><col style="width:8%"></colgroup>
    <tr>
      <td class="b">DATE VISITE ${formDate(header.visitDate)}</td>
      <td colspan="3" class="b right">HEURE DE DEBUT DE VISITE : ${formTime(header.startTime)}</td>
      <td colspan="3" class="number">N°${text(header.reportNumber)}</td>
    </tr>
    <tr>
      <td><span class="b">SECTEUR :</span> ${text(header.sector)}</td>
      <td><span class="b">LOT :</span> ${text(header.lot)}</td>
      <td colspan="2"><span class="b">SECTION :</span> ${text(header.section)}</td>
      <td colspan="3"><span class="b">VILLAGE :</span> ${text(header.village)}</td>
    </tr>
    <tr>
      <td colspan="4"><span class="b">NOM PLANTEUR :</span> ${text(header.planterName)}</td>
      <td class="b">RESIDENT</td>
      <td class="center b">OUI ${yesNo(header.resident, true)}</td>
      <td class="center b">NON ${yesNo(header.resident, false)}</td>
    </tr>
    <tr>
      <td colspan="2"><span class="b">MATRICULE PLANTEUR (APROMAC):</span> ${text(header.planterMatricule)}</td>
      <td colspan="5"><span class="b">TEL/ EMAIL :</span> ${text(header.planterContact)}</td>
    </tr>
    <tr>
      <td colspan="3" rowspan="3" class="noborder"></td>
      <td rowspan="3" class="geo b center">Coordonnées Géo.</td>
      <td colspan="3"><span class="b">X :</span> ${coordinates ? coordinates.x.toFixed(6) : ''}</td>
    </tr>
    <tr><td colspan="3"><span class="b">Y :</span> ${coordinates ? coordinates.y.toFixed(6) : ''}</td></tr>
    <tr><td colspan="3"><span class="b">Z :</span> ${coordinates?.z != null ? `${Math.round(coordinates.z)} m` : ''}</td></tr>
  </table>`;
}

function physicalSection(report: VisitReport) {
  const totals = parcelTotals(report.parcels);
  const rows = report.parcels.map(
    (parcel) => `
    <tr>
      <td>${text(parcel.creationYear)}</td><td>${text(parcel.areaHa)}</td><td>${text(parcel.layout)}</td>
      <td>${text(parcel.density)}</td><td>${text(parcel.clone)}</td><td>${text(parcel.tappingStartYear)}</td>
      <td>${text(parcel.aliveTrees)}</td><td>${text(parcel.openingTappedTrees)}</td>
      <td>${text(parcel.totalTappedTrees)}</td><td>${text(parcel.tappingFrequency)}</td>
    </tr>`,
  );
  for (let index = rows.length; index < MIN_PARCEL_ROWS; index += 1) {
    rows.push(`<tr>${'<td></td>'.repeat(10)}</tr>`);
  }

  return `
  <div class="section-label">I/ DONNEES PHYSIQUES</div>
  <table class="grid center-cells">
    <tr class="head">
      <th>Années de création</th><th>Superficie (Ha)</th><th>Dispositif</th><th>Densité (arbres/ha)</th><th>Clône</th>
      <th>Année de mise en saignée</th><th>arbres vivants</th><th>Arbres Saignés à l'ouverture</th>
      <th>Total Arbres Saignés</th><th class="shade">Fréquence saignée</th>
    </tr>
    ${rows.join('')}
    <tr>
      <td class="b">TOTAL</td><td>${formatTotal(totals.areaHa)}</td><td></td><td></td><td></td><td></td>
      <td>${formatTotal(totals.aliveTrees)}</td><td>${formatTotal(totals.openingTappedTrees)}</td>
      <td>${formatTotal(totals.totalTappedTrees)}</td><td></td>
    </tr>
  </table>`;
}

function programmeSection(report: VisitReport) {
  const { visits, tapperNeed } = report.programme;
  const columns = Math.max(MIN_VISIT_COLUMNS, visits.length);
  const cells = (pick: (index: number) => string) =>
    Array.from({ length: columns }, (_, index) => `<td class="center">${pick(index)}</td>`).join('');

  return `
  <table class="programme">
    <tr>
      <td class="side-label b" rowspan="3">II/ PROGRAMME<br>DE VISITE</td>
      <td class="grid-cell b label-cell">N° visite</td>
      ${cells((index) => `<span class="b">${index + 1}</span>`)}
      <td class="need-head">Besoin en saigneur</td>
    </tr>
    <tr>
      <td class="grid-cell b label-cell">Date visite prévue</td>
      ${cells((index) => (visits[index]?.plannedDate ? formDate(visits[index].plannedDate) : ''))}
      <td class="need-value" rowspan="2">${text(tapperNeed)}</td>
    </tr>
    <tr>
      <td class="grid-cell b label-cell">Date visite réalisée</td>
      ${cells((index) => (visits[index]?.doneDate ? formDate(visits[index].doneDate) : ''))}
    </tr>
  </table>`;
}

/** One criteria group as the form draws it: labels on top, B/M underneath, grey filler past its last criterion. */
function groupRows(report: VisitReport, group: ConstatGroup, columns: number) {
  const ratings = report.constats.ratings;
  const filler = (count: number) => (count > 0 ? `<td class="shade" colspan="${count}" rowspan="2"></td>` : '');
  const heads = group.criteria.map((criterion) => `<td class="crit">${escapeHtml(criterion.label)}</td>`).join('');
  const values = group.criteria
    .map((criterion) => {
      const rating = ratings[criterion.id];
      return `<td class="rating${rating === 'bad' ? ' bad' : ''}">${rating ? RATING_LETTER[rating] : ''}</td>`;
    })
    .join('');
  return `
    <tr><td class="group b" rowspan="2">${escapeHtml(group.label)}</td>${heads}${filler(columns - group.criteria.length)}</tr>
    <tr>${values}</tr>`;
}

function constatsSection(report: VisitReport) {
  const [entretien, ...others] = CONSTAT_GROUPS;
  const { tappingStartDate, passMark } = report.constats;
  const treeRange = passMark.treeFrom || passMark.treeTo ? `A${text(passMark.treeFrom)} - ${text(passMark.treeTo)}` : 'A………- ………';

  return `
  <div class="section-label">III/ CONSTATS</div>
  <table class="grid constats entretien">
    ${groupRows(report, entretien, CONSTAT_COLUMNS)}
  </table>

  <div class="constats-row">
    <table class="grid constats">
      ${others.map((group) => groupRows(report, group, SIDE_GRID_COLUMNS)).join('')}
    </table>
    <table class="grid pass-mark">
      <tr><td class="shade-light b center">Date de début de saignée</td><td class="shade b center" colspan="2">Marquage Passage</td></tr>
      <tr>
        <td class="center" rowspan="2">${formDate(tappingStartDate)}</td>
        <td class="b">Ligne N° :</td><td>${text(passMark.line)}</td>
      </tr>
      <tr><td class="b">Arbre :</td><td>${treeRange}</td></tr>
    </table>
  </div>
  <div class="legend">Appréciation: Bon (B) ou mauvais (M)</div>`;
}

function recommendationsSection(report: VisitReport) {
  const fromConstats = badCriteria(report).map((criterion) => ({
    constat: criterionConstat(criterion.id),
    ...(report.recommendations.fromConstats[criterion.id] ?? { causes: '', actionPlan: '', responsible: '' }),
  }));
  const rows = [...fromConstats, ...report.recommendations.free].map(
    (item) => `
    <tr>
      <td>${text(item.constat)}</td><td>${text(item.causes)}</td>
      <td>${text(item.actionPlan)}</td><td>${text(item.responsible)}</td>
    </tr>`,
  );
  for (let index = rows.length; index < MIN_RECOMMENDATION_ROWS; index += 1) {
    rows.push('<tr class="empty"><td></td><td></td><td></td><td></td></tr>');
  }

  return `
  <table class="grid recommendations">
    <colgroup><col style="width:23%"><col style="width:27%"><col style="width:38%"><col style="width:12%"></colgroup>
    <tr><th colspan="4" class="reco-title">RECOMMANDATIONS</th></tr>
    <tr class="head"><th>Constats</th><th>Causes</th><th>Plan d'action</th><th>Responsable</th></tr>
    ${rows.join('')}
  </table>`;
}

function closingSection(report: VisitReport) {
  const { closing } = report;
  const planterSignedOn = closing.planter.signature
    ? formDate(new Date(closing.planter.signature.signedAt).toISOString().slice(0, 10))
    : '';

  return `
  <table class="grid closing">
    <colgroup><col style="width:23%"><col style="width:27%"><col style="width:12%"><col style="width:12%"><col style="width:26%"></colgroup>
    <tr class="closing-head">
      <th>Le rapporteur</th><th>Planteur /Représentant</th><th>Présence du Planteur</th><th>Présence du Saigneur</th><th>Date prochaine visite</th>
    </tr>
    <tr>
      <td><span class="b">Nom :</span> ${text(closing.reporter.name)}</td>
      <td><span class="b">Nom:</span> ${text(closing.planter.name)}</td>
      <td class="center b">OUI ${yesNo(closing.planterPresent, true)}</td>
      <td class="center b">OUI ${yesNo(closing.tapperPresent, true)}</td>
      <td class="center">${formDate(closing.nextVisitDate)}</td>
    </tr>
    <tr>
      <td><span class="b">Fonction :</span> ${text(closing.reporter.role)}</td>
      <td><span class="b">Qualité:</span> ${text(closing.planter.quality)}</td>
      <td class="center b">NON ${yesNo(closing.planterPresent, false)}</td>
      <td class="center b">NON ${yesNo(closing.tapperPresent, false)}</td>
      <td class="noborder-cell"></td>
    </tr>
    <tr>
      <td><span class="b">Contact :</span> ${text(closing.reporter.contact)}</td>
      <td><span class="b">Contact:</span> ${text(closing.planter.contact)}</td>
      <td colspan="3"><span class="b">Lieu de réception du rapport :</span> ${text(closing.receptionPlace)}</td>
    </tr>
    <tr class="signatures">
      <td><span class="b">Signature :</span>${signatureSvg(closing.reporter.signature)}</td>
      <td><span class="b">Date et signature:</span> ${planterSignedOn}${signatureSvg(closing.planter.signature)}</td>
      <td colspan="2"><span class="b">VISA CONTROLEUR :</span> ${text(closing.visa.name)}${signatureSvg(closing.visa.signature)}</td>
      <td class="end-time"><span class="b">HEURE DE FIN DE VISITE :</span> ${formTime(closing.endTime)}</td>
    </tr>
  </table>`;
}

const STYLES = `
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 6.4pt; color: #000; padding: 14pt 20pt; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  .grid td, .grid th { border: 0.6pt solid #000; padding: 1.5pt 2.5pt; vertical-align: middle; word-wrap: break-word; }
  th { font-weight: bold; }
  .b { font-weight: bold; }
  .center, .center-cells td, .center-cells th { text-align: center; }
  .right { text-align: right; }
  .shade { background: #c9c9c9; }
  .shade-light { background: #e4e4e4; }
  .mark { font-weight: bold; font-size: 8pt; margin-left: 3pt; }

  .logos { display: flex; justify-content: space-between; align-items: center; height: 36pt; padding: 0 18pt; }
  .logo { width: 70pt; height: 32pt; }
  .title { width: 62%; margin: 2pt 0 6pt 22%; border: 1pt solid #000; background: #d9d9d9; text-align: center; font-weight: bold; font-size: 8pt; padding: 2pt; }

  .identity td { height: 12pt; }
  .identity .number { color: #e00000; font-weight: bold; font-size: 9pt; text-align: center; }
  .identity .geo { font-size: 8pt; background: #e4e4e4; }
  .identity .noborder { border: none; }

  .section-label { font-weight: bold; font-size: 6.6pt; margin: 6pt 0 2pt; }
  .head th { font-size: 5.8pt; height: 18pt; }
  .center-cells td { height: 11pt; }

  .programme { margin-top: 6pt; }
  .programme td { padding: 1.5pt 2.5pt; height: 10pt; }
  .programme .side-label { width: 16%; font-size: 6.6pt; vertical-align: top; border: none; }
  .programme .grid-cell, .programme td.center { border: 0.6pt solid #000; }
  .programme .label-cell { width: 14%; }
  .programme .need-head { width: 15%; border: 1.4pt solid #000; background: #c9c9c9; font-weight: bold; font-size: 8pt; text-align: center; }
  .programme .need-value { border: 1.4pt solid #000; text-align: center; font-size: 9pt; font-weight: bold; }

  .constats .group { width: 14%; font-size: 6pt; text-align: left; }
  .constats .crit { font-weight: bold; font-size: 5.4pt; text-align: center; height: 13pt; }
  .constats .rating { text-align: center; font-weight: bold; height: 10pt; }
  .constats .rating.bad { color: #c00000; }
  .entretien { width: 88%; }
  .constats-row { display: flex; gap: 0; margin-top: 6pt; align-items: flex-start; }
  .constats-row > .constats { width: 74%; }
  .pass-mark { width: 26%; }
  .pass-mark td { height: 12pt; font-size: 5.8pt; }
  .legend { font-weight: bold; margin-top: 2pt; }

  .recommendations { margin-top: 8pt; }
  .recommendations .reco-title { background: #d9d9d9; font-size: 9pt; font-weight: normal; padding: 3pt; }
  .recommendations .head th { height: 11pt; font-size: 6.6pt; }
  .recommendations td { height: 20pt; vertical-align: top; }
  .recommendations tr.empty td { height: 22pt; }

  .closing { margin-top: 8pt; page-break-inside: avoid; break-inside: avoid; }
  .closing .closing-head th { border: none; text-decoration: underline; text-align: left; font-size: 6.2pt; }
  .closing td { height: 12pt; }
  .closing .noborder-cell { border-bottom: none; }
  .closing .signatures td { height: 40pt; vertical-align: top; }
  .closing .end-time { vertical-align: bottom !important; }
  .signature { display: block; width: 100%; height: 28pt; }
`;

/** The whole form, filled from `report`, as a standalone HTML page. */
export function buildVisitReportHtml(report: VisitReport) {
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8"><title>Rapport de visite ${escapeHtml(report.header.reportNumber)}</title><style>${STYLES}</style></head>
<body>
  ${headerSection(report)}
  ${physicalSection(report)}
  ${programmeSection(report)}
  ${constatsSection(report)}
  ${recommendationsSection(report)}
  ${closingSection(report)}
</body>
</html>`;
}

/**
 * Renders the report to an A4 PDF and returns its URI, named after the report.
 *
 * expo-print saves into the host app's shared cache, which Expo Go forbids
 * this project to read or share ("Not allowed to read file under given URL").
 * So the PDF comes back as base64 and is written into the project's own cache,
 * which also gives the recipient a readable file name instead of a UUID.
 */
export async function printVisitReportToFile(report: VisitReport) {
  const { base64 } = await Print.printToFileAsync({
    html: buildVisitReportHtml(report),
    ...A4,
    base64: true,
  });
  if (!base64) throw new Error('PDF content missing');
  const file = new File(Paths.cache, pdfFileName(report));
  await file.write(base64, { encoding: 'base64' });
  return file.uri;
}

/** "Rapport-visite-RV2612231565.pdf", safe on every file system. */
function pdfFileName(report: VisitReport) {
  const number = report.header.reportNumber.replace(/[^A-Za-z0-9-]/g, '');
  return `Rapport-visite-${number || 'sans-numero'}.pdf`;
}

/** Opens the share sheet on the report's PDF (save, send by mail or WhatsApp…). */
export async function shareVisitReportPdf(report: VisitReport) {
  const uri = await printVisitReportToFile(report);
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing unavailable');
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: `Rapport de visite N° ${report.header.reportNumber}`,
  });
}

/** Opens the system print dialog, which also previews the PDF and can save it. */
export async function printVisitReport(report: VisitReport) {
  await Print.printAsync({ html: buildVisitReportHtml(report), ...A4 });
}
