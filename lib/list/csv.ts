/**
 * One CSV cell. Anyone can put any text in a sign-up, and a spreadsheet runs a cell that starts with
 * one of these characters as a formula, so such a cell gets a leading apostrophe.
 */
function cell(value: string | number | boolean | Date | null): string {
  const text = value instanceof Date ? value.toISOString() : String(value ?? "");
  const safe = typeof value === "string" && /^[=+\-@\t\r\n]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/** The byte order mark makes Excel read ë and ç correctly. */
export const toCsv = (rows: (string | number | boolean | Date | null)[][]) =>
  `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
