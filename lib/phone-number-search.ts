/**
 * Matches "full number" search ("+120518788") as well as the partial
 * "first N digits...last N digits" shorthand ("+1...88").
 */
export function matchesNumberQuery(number: string, query: string): boolean {
  const trimmed = query.trim();
  if (!trimmed) return true;

  const dotsIndex = trimmed.indexOf("...");
  if (dotsIndex !== -1) {
    const prefix = trimmed.slice(0, dotsIndex).trim();
    const suffix = trimmed.slice(dotsIndex + 3).trim();
    return (
      (!prefix || number.startsWith(prefix)) &&
      (!suffix || number.endsWith(suffix))
    );
  }

  return number.toLowerCase().includes(trimmed.toLowerCase());
}
