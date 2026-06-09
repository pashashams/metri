/* ---------------------------------------------------------------------------
 * Centralized display formatters for API data. Thin wrappers over the existing
 * Persian helpers in lib/utils.ts so formatting stays in one place.
 * ------------------------------------------------------------------------- */

import { faNum, faPercent, toFa, toman } from "@/lib/utils";

export { toFa as toPersianDigits };

/** Format an amount in Toman with Persian digits. */
export function formatMoneyIRR(value: number | null | undefined): string {
  return toman(Number(value ?? 0));
}

/** Format a percentage with Persian digits. */
export function formatPercent(value: number | null | undefined, fractionDigits = 0): string {
  return faPercent(Number(value ?? 0), fractionDigits);
}

/** Format a square-meter value with Persian digits. */
export function formatMeters(value: number | null | undefined, fractionDigits = 2): string {
  const n = Number(value ?? 0);
  const fixed = Number.isInteger(n) ? faNum(n) : faNum(n, fractionDigits);
  return `${fixed} متر`;
}

function toDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  // Frappe datetimes look like "YYYY-MM-DD HH:MM:SS" (local, no TZ).
  const d = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Format a backend datetime into a Jalali (Persian-calendar) date with Persian
 * digits, using the native Intl API (no date library). Falls back to a
 * Gregorian rendering if the runtime lacks the Persian calendar.
 */
export function formatPersianDate(value: string | null | undefined): string {
  const d = toDate(value);
  if (!d) return "—";
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  } catch {
    const datePart = String(value).slice(0, 10);
    return toFa(datePart.split("-").reverse().join("/"));
  }
}

/** Short Jalali month label for chart axes from a backend date. */
export function shortMonthLabel(value: string | null | undefined): string {
  const d = toDate(value);
  if (!d) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "short" }).format(d);
  } catch {
    return "";
  }
}
