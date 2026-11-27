const byteOrderMark = "﻿";

// Spreadsheets run a cell as a formula when it starts with one of these.
const formulaStart = /^[=+\-@\t\r]/;
const needsQuotes = /[",\r\n]/;

/**
 * One CSV cell. Guest names come from pasted text, so a cell that would start a
 * formula in Excel or Sheets gets a leading single quote. A cell with a comma,
 * quote or line break is wrapped in quotes, with inner quotes doubled (RFC 4180).
 */
export function csvCell(value: string): string {
	const safe = formulaStart.test(value) ? `'${value}` : value;
	return needsQuotes.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/**
 * Rows as CSV text: CRLF line endings (RFC 4180) and a UTF-8 byte order mark,
 * which makes Excel read Bengali text as UTF-8 instead of the local code page.
 */
export function toCsv(rows: readonly (readonly string[])[]): string {
	return byteOrderMark + rows.map(row => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
