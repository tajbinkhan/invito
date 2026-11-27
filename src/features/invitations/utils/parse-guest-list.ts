/** One guest read from a pasted list. `phone` is "" when the line has none. */
export type PastedGuestLine = { line: number; name: string; phone: string };

const bengaliZero = "০".charCodeAt(0);

/** Bengali digits (০-৯) to ASCII digits, so pasted Bengali phone numbers dial. */
function toAsciiDigits(text: string): string {
	return text.replace(/[০-৯]/g, digit => String(digit.charCodeAt(0) - bengaliZero));
}

// "1. ", "12) ", "১. ", "- ", "• " at the start of a line.
const listMarker = /^(?:[\d০-৯]+[.)]|[-–•*])\s+/;

const minPhoneDigits = 6;

const collapseSpaces = (text: string) => text.replace(/\s+/g, " ").trim();

const isDigit = (char: string) => /^[\d০-৯]$/.test(char);

// Characters a phone number can hold after its optional leading "+".
const isPhoneChar = (char: string) => isDigit(char) || char === "-" || /^\s$/.test(char);

// Characters between the name and the phone number. They go with neither part.
const isSeparator = (char: string) => /^[\s,;|–-]$/.test(char);

// Finds where a phone number at the end of the line starts, or -1 if the line
// does not end in one. It walks back from the end one character at a time, so
// its work grows with the line's length and no faster, whatever the line holds.
function phoneStart(text: string): number {
	if (text === "" || !isDigit(text[text.length - 1])) return -1;
	let start = text.length - 1;
	while (start > 0 && isPhoneChar(text[start - 1])) start -= 1;
	// Spaces and dashes in front of the first digit are separators, not phone.
	while (!isDigit(text[start])) start += 1;
	if (start > 0 && text[start - 1] === "+") start -= 1;
	return start;
}

function trimTrailingSeparators(text: string): string {
	let end = text.length;
	while (end > 0 && isSeparator(text[end - 1])) end -= 1;
	return text.slice(0, end);
}

function splitLine(text: string): { name: string; phone: string } {
	const start = phoneStart(text);
	if (start !== -1) {
		const phone = toAsciiDigits(text.slice(start));
		if (phone.replace(/\D/g, "").length >= minPhoneDigits) {
			return { name: collapseSpaces(trimTrailingSeparators(text.slice(0, start))), phone };
		}
	}
	return { name: collapseSpaces(text), phone: "" };
}

/**
 * Reads a pasted guest list with one guest per line and an optional phone
 * number at the end of each line. Blank lines are skipped; line numbers count
 * every line so errors can point at the right one. A line with only a phone
 * number comes back with an empty name for the caller to reject.
 */
export function parseGuestList(text: string): PastedGuestLine[] {
	return text.split(/\r?\n/).flatMap((raw, index) => {
		const trimmed = raw.trim().replace(listMarker, "");
		if (trimmed === "") return [];
		return [{ line: index + 1, ...splitLine(trimmed) }];
	});
}
