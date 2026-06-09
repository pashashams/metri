export type ClassValue = string | number | null | false | undefined;

/** Lightweight className combiner. */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Convert any ASCII digits inside a string/number to Persian digits. */
export function toFa(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/** Format a number with thousands separators, then Persian digits. */
export function faNum(value: number, fractionDigits = 0): string {
  const fixed = value.toLocaleString("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return toFa(fixed);
}

/** Format a Toman amount. */
export function toman(value: number): string {
  return `${faNum(value)} تومان`;
}

/** Format a percentage with Persian digits. */
export function faPercent(value: number, fractionDigits = 0): string {
  return `${faNum(value, fractionDigits)}٪`;
}

/** Convert large toman to a short label (e.g. میلیارد / میلیون). */
export function shortToman(value: number): string {
  if (value >= 1_000_000_000_000) return `${faNum(value / 1_000_000_000_000, 1)} همت`;
  if (value >= 1_000_000_000) return `${faNum(value / 1_000_000_000, 2)} میلیارد تومان`;
  if (value >= 1_000_000) return `${faNum(value / 1_000_000, 1)} میلیون تومان`;
  return toman(value);
}
