/** One guest read from a pasted list. `phone` is "" when the line has none. */
export type PastedGuestLine = { line: number; name: string; phone: string };

const bengaliZero = "০".charCodeAt(0);

/** Bengali digits (০-৯) to ASCII digits, so pasted Bengali phone numbers dial. */
function toAsciiDigits(text: string): string {
	return text.replace(/[০-৯]/g, digit => String(digit.charCodeAt(0) - bengaliZero));
}

// "1. ", "12) ", "১. ", "- ", "• " at the start of a line.
const listMarker = /^(?:[\d০-৯]+[.)]|[-–•*])\s+/;

// A phone number at the end of the line, after optional separators. The name
// part is lazy so the separators go with neither part.
const trailingPhone = /^(.*?)[\s,;|–-]*(\+?[\d০-৯][\d০-৯\s-]*[\d০-৯])$/;

const minPhoneDigits = 6;

const collapseSpaces = (text: string) => text.replace(/\s+/g, " ").trim();

function splitLine(text: string): { name: string; phone: string } {
	const match = trailingPhone.exec(text);
	if (match) {
		const phone = toAsciiDigits(match[2]);
		if (phone.replace(/\D/g, "").length >= minPhoneDigits) {
			return { name: collapseSpaces(match[1]), phone };
		}
	}
	return { name: collapseSpaces(text), phone: "" };
}

/**
 * Reads a pasted guest list: one guest per line, with an optional phone
 * number at the end of the line. Blank lines are skipped; line numbers count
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
