// A hand-written RFC 5545 calendar file with one event. Times are written in
// UTC ("Z"), worked out from the event's time zone by the caller, so Google
// and Apple Calendar show them at the right local time with no VTIMEZONE.

/** Used because events have no end time: three hours after the start. */
export const defaultDurationMinutes = 180;

export type IcsEvent = {
	uid: string;
	title: string;
	startsAt: Date;
	venueName: string;
	address: string;
	/** DTSTAMP: when the file was made. */
	stamp: Date;
	durationMinutes?: number;
};

const maxLineOctets = 75;
const encoder = new TextEncoder();

/** Escapes backslash, semicolon, comma and line breaks in a TEXT value. */
export function escapeIcsText(value: string): string {
	return value
		.replace(/\\/g, "\\\\")
		.replace(/;/g, "\\;")
		.replace(/,/g, "\\,")
		.replace(/\r\n|\r|\n/g, "\\n");
}

/** Folds a line at 75 octets with CRLF + space, never inside a character. */
export function foldIcsLine(line: string): string {
	const parts: string[] = [];
	let current = "";
	let octets = 0;
	// Continuation lines lose one octet to the leading space.
	let limit = maxLineOctets;
	for (const char of line) {
		const size = encoder.encode(char).length;
		if (octets + size > limit) {
			parts.push(current);
			current = "";
			octets = 0;
			limit = maxLineOctets - 1;
		}
		current += char;
		octets += size;
	}
	parts.push(current);
	return parts.join("\r\n ");
}

function utcStamp(date: Date): string {
	return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** The .ics text for one event, with CRLF line endings. */
export function buildIcs(event: IcsEvent): string {
	const end = new Date(
		event.startsAt.getTime() + (event.durationMinutes ?? defaultDurationMinutes) * 60_000
	);
	const location = [event.venueName.trim(), event.address.trim()].filter(Boolean).join(", ");
	const lines = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Invito//Invitation//EN",
		"CALSCALE:GREGORIAN",
		"METHOD:PUBLISH",
		"BEGIN:VEVENT",
		`UID:${event.uid}`,
		`DTSTAMP:${utcStamp(event.stamp)}`,
		`DTSTART:${utcStamp(event.startsAt)}`,
		`DTEND:${utcStamp(end)}`,
		`SUMMARY:${escapeIcsText(event.title)}`,
		...(location ? [`LOCATION:${escapeIcsText(location)}`] : []),
		"END:VEVENT",
		"END:VCALENDAR"
	];
	return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}
