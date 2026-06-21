/* ---------------------------------------------------------------------------
 * Iranian mobile-number helpers (client-side).
 *
 * Mirrors the canonical backend normaliser
 * (melkmetri_core/services/otp_security.py) so the UI can validate before a
 * round-trip and show the same canonical 09xxxxxxxxx form. The backend remains
 * the source of truth — this is only for fast, friendly client validation.
 * ------------------------------------------------------------------------- */

// Persian (۰-۹) and Arabic-Indic (٠-٩) digits → ASCII.
const PERSIAN_ZERO = "۰".charCodeAt(0);
const ARABIC_ZERO = "٠".charCodeAt(0);

function toAsciiDigits(value: string): string {
  let out = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if (code >= PERSIAN_ZERO && code <= PERSIAN_ZERO + 9) {
      out += String(code - PERSIAN_ZERO);
    } else if (code >= ARABIC_ZERO && code <= ARABIC_ZERO + 9) {
      out += String(code - ARABIC_ZERO);
    } else {
      out += ch;
    }
  }
  return out;
}

const IRAN_MOBILE = /^09\d{9}$/;

/**
 * Normalise an Iranian mobile number to the canonical `09xxxxxxxxx` form.
 * Accepts `09…`, `+989…`, `989…`, `9…`, `00989…` with spaces/dashes/parens and
 * Persian/Arabic digits. Returns `null` for anything that is not a valid
 * Iranian mobile number.
 */
export function normalizePhone(raw: string | null | undefined): string | null {
  if (raw == null) return null;

  let s = toAsciiDigits(String(raw)).trim();
  s = s.replace(/[\s\-().]/g, "");
  if (!s) return null;

  if (s.startsWith("+")) s = s.slice(1);
  if (s.startsWith("00")) s = s.slice(2);
  if (s.startsWith("98")) {
    let rest = s.slice(2);
    if (rest.startsWith("0")) rest = rest.slice(1); // +98 0912… (country code + trunk zero)
    s = rest;
  }
  if (s.length === 10 && s.startsWith("9")) s = "0" + s;

  return IRAN_MOBILE.test(s) ? s : null;
}

/** True when `raw` normalises to a valid Iranian mobile number. */
export function isValidIranMobile(raw: string | null | undefined): boolean {
  return normalizePhone(raw) !== null;
}
