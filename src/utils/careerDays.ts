import type { ExperienceDataInput } from "../data/ExperienceData.ts";

const MONTHS: string[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Jun 2024" -> the first day of that month, or of a later one with `add` */
function monthStart(text: string, add = 0): Date {
  const [month, year] = text.trim().split(" ");
  return new Date(Number(year), MONTHS.indexOf(month) + add, 1);
}

/** The date of day number `index` (from 0) of a period, e.g. "14 Mar 2022". */
export function dayOf(period: ExperienceDataInput["period"], index: number): string {
  const day: Date = monthStart(period.split(" - ")[0]);
  day.setDate(day.getDate() + index);
  return `${day.getDate()} ${MONTHS[day.getMonth()]} ${day.getFullYear()}`;
}

/** Days in a period such as "Jun 2024 - Feb 2026" (whole months) or "Jun 2026 - Present" (until `today`). */
export function daysIn(period: ExperienceDataInput["period"], today: Date): number {
  const [from, to] = period.split(" - ");
  const end: Date = to === "Present" ? today : monthStart(to, 1);
  return Math.max(1, Math.round((end.getTime() - monthStart(from).getTime()) / 86_400_000));
}
