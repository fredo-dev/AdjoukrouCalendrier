import { ADJ_WEEK, DAY_NAMES, HOLIDAYS } from "../data/adjoukrouData";

// Date ancre : 1er avril 2024 = "Lis" (index 0). Mois en base 0 pour Date.UTC.
const ANCHOR_UTC = Date.UTC(2024, 3, 1);
const MS_DAY = 86_400_000;
const FR_INITIALS = ["D", "L", "M", "M", "J", "V", "S"];
export const FR_WEEKDAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

const pad = (n: number) => String(n).padStart(2, "0");

export type DayInfo = {
  year: number;
  month: number; // 0-11
  day: number;
  adjIndex: number;
  adjName: string;
  frInitial: string;
  frWeekday: string;
  name: string; // prénom ou fête ("" si inconnu)
  isHoliday: boolean;
};

/** Index 0-5 dans le cycle de 6 jours (modulo positif) */
export function adjIndexOf(year: number, month: number, day: number): number {
  const diffDays = Math.round((Date.UTC(year, month, day) - ANCHOR_UTC) / MS_DAY);
  return ((diffDays % 6) + 6) % 6;
}

export function getDayInfo(year: number, month: number, day: number): DayInfo {
  const key = `${pad(month + 1)}-${pad(day)}`;
  const dow = new Date(year, month, day).getDay();
  const adjIndex = adjIndexOf(year, month, day);
  return {
    year, month, day, adjIndex,
    adjName: ADJ_WEEK[adjIndex],
    frInitial: FR_INITIALS[dow],
    frWeekday: FR_WEEKDAYS[dow],
    name: DAY_NAMES[key] ?? "",
    isHoliday: HOLIDAYS.has(key),
  };
}

export const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

export function buildMonth(year: number, month: number): DayInfo[] {
  return Array.from({ length: daysInMonth(year, month) }, (_, i) => getDayInfo(year, month, i + 1));
}

export const infoFromDate = (d: Date) => getDayInfo(d.getFullYear(), d.getMonth(), d.getDate());

/** "d'Abedi" / "de Dogbo" */
const elide = (n: string) => (/^[aeiouyâêîôûéèëïöAEIOUY]/.test(n) ? `d'${n}` : `de ${n}`);

export function shareText(i: DayInfo, today = false): string {
  const when = today ? "Aujourd'hui nous sommes" : `Le ${i.day}/${i.month + 1}/${i.year}, nous sommes`;
  if (!i.name) return `${when} ${i.adjName} !`;
  return i.isHoliday
    ? `${when} ${i.adjName} — ${i.name} !`
    : `${when} ${i.adjName}, jour ${elide(i.name)} !`;
}
 