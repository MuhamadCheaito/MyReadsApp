/** The design is set on this day; every relative date and label counts from it. */
export const DESIGN_TODAY = '2026-09-28';

const DAY = 86_400_000;

const toUtc = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
};

export const addDays = (iso: string, days: number) =>
  new Date(toUtc(iso) + days * DAY).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string) =>
  Math.round((toUtc(to) - toUtc(from)) / DAY);

export const weekdayIndex = (iso: string) => new Date(toUtc(iso)).getUTCDay();
export const dayOfMonth = (iso: string) => Number(iso.slice(8, 10));

export function shiftMonth(month: string, by: number) {
  const [year, index] = month.split('-').map(Number);
  return new Date(Date.UTC(year, index - 1 + by, 1)).toISOString().slice(0, 7);
}
