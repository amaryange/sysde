/**
 * French date formatting done from tables rather than `toLocaleDateString`.
 *
 * Hermes ships a reduced ICU on Android, so `Intl` output there varies by
 * device and can silently fall back to English. The app is French-only, so
 * spelling the names out keeps the header identical on every device.
 */

export const DAYS = [
  'dimanche',
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
] as const;

const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
] as const;

/** Abbreviations as the Imprimerie nationale gives them; the four short months
 *  are never cut. */
const MONTHS_SHORT = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
] as const;

/**
 * Reads a `YYYY-MM-DD` calendar day as local midnight. `new Date(iso)` would
 * read it as UTC midnight, which west of Greenwich lands on the previous day.
 */
export function parseCalendarDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);

  return new Date(year, month - 1, day);
}

const pad2 = (value: number) => String(value).padStart(2, '0');

/** The local calendar day as `YYYY-MM-DD`; the inverse of `parseCalendarDate`. */
export function toCalendarDate(date: Date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** `08h40`, the French clock notation the paper forms use. */
export function formatClockTime(date: Date) {
  return `${pad2(date.getHours())}h${pad2(date.getMinutes())}`;
}

/** Today at local midnight, so it compares cleanly with `parseCalendarDate`. */
export function startOfToday() {
  const now = new Date();

  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Calendar arithmetic: built from the date parts rather than adding
 *  milliseconds, which would drift by an hour across a DST change. */
export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Whole calendar days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

/** `Novembre 2026`, capitalised, for a calendar title. */
export function formatMonthYear(date: Date) {
  const month = MONTHS[date.getMonth()];

  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getFullYear()}`;
}

/** Days in the month `date` falls in. Day 0 of the next month is its last. */
export function daysInMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/** `vendredi 2 octobre 2026`, lowercase, for use after a label. */
export function formatFullDate(date: Date) {
  const dayNumber = date.getDate() === 1 ? '1er' : date.getDate();

  return `${DAYS[date.getDay()]} ${dayNumber} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** `11 sept. 2026`. Bounded in length whatever the month, so it holds to one
 *  line where a row's height has to stay fixed. */
export function formatShortDate(date: Date) {
  const dayNumber = date.getDate() === 1 ? '1er' : date.getDate();

  return `${dayNumber} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

/** `{ day: '18', month: 'Sept.' }`, for a stacked calendar badge. */
export function formatDateBadge(date: Date) {
  const month = MONTHS_SHORT[date.getMonth()];

  return { day: String(date.getDate()), month: `${month.charAt(0).toUpperCase()}${month.slice(1)}` };
}

/** `mardi 7 novembre`. Capitalised for use as a standalone line. */
export function formatLongDate(date: Date) {
  const day = DAYS[date.getDay()];
  // French drops the ordinal everywhere except the first of the month.
  const dayNumber = date.getDate() === 1 ? '1er' : date.getDate();

  return `${day.charAt(0).toUpperCase()}${day.slice(1)} ${dayNumber} ${MONTHS[date.getMonth()]}`;
}

/**
 * `Du 17 au 19 févr. 2026`, giving the month and year once when both ends
 * share them: `Du 28 sept. au 12 oct. 2026`, `Du 29 déc. 2026 au 2 janv. 2027`.
 */
export function formatDateRange(start: Date, end: Date) {
  const dayOf = (date: Date) => (date.getDate() === 1 ? '1er' : String(date.getDate()));
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();
  const from = sameMonth
    ? dayOf(start)
    : sameYear
      ? `${dayOf(start)} ${MONTHS_SHORT[start.getMonth()]}`
      : formatShortDate(start);

  return `Du ${from} au ${formatShortDate(end)}`;
}
