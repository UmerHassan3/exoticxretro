import { parsePhoneNumberFromString } from "libphonenumber-js/min";

/**
 * The stored number always includes its country code (e.g. "+120518788").
 * Search and copy behavior operate on the number *after* the country code,
 * so this strips it using real ITU calling-code data — calling codes vary
 * from 1 to 3 digits, so a fixed-length substring won't work.
 */
export function stripCountryCode(number: string): string {
  const trimmed = number.trim();
  if (!trimmed.startsWith("+")) return trimmed.replace(/\D/g, "");

  const parsed = parsePhoneNumberFromString(trimmed);
  if (parsed) return parsed.nationalNumber;

  // Unrecognized calling code: best effort, strip just the "+".
  return trimmed.slice(1).replace(/\D/g, "");
}

/** Strips anything that isn't a digit, including a leading "+". */
export function sanitizeDigitsInput(value: string): string {
  return value.replace(/\D/g, "");
}

export function matchesFullNumberQuery(number: string, query: string): boolean {
  const digits = sanitizeDigitsInput(query);
  if (!digits) return true;
  return stripCountryCode(number).includes(digits);
}

export function matchesPartialNumberQuery(
  number: string,
  firstTwo: string,
  lastTwo: string
): boolean {
  const first = sanitizeDigitsInput(firstTwo);
  const last = sanitizeDigitsInput(lastTwo);
  if (!first && !last) return true;

  const national = stripCountryCode(number);
  return (
    (!first || national.startsWith(first)) &&
    (!last || national.endsWith(last))
  );
}
