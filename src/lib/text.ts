/** Must match normalize_text() in the database migration. */
export function normalizeText(s: string): string {
  const map: Record<string, string> = { "أ": "ا", "إ": "ا", "آ": "ا", "ى": "ي", "ة": "ه" };
  return s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآىة]/g, (c) => map[c]);
}

export const escapeLike = (s: string) => s.replace(/[\\%_]/g, "\\$&");

/** Quotes a CSV cell and neutralises spreadsheet formulas. */
export function csvCell(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export const todayAlgiers = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Algiers" }).format(new Date());
