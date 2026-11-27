import { parseIsoDate } from "@/features/card-content/utils/iso-date";

const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** True for a 24-hour "HH:mm" time. */
export function isLocalTime(value: string): boolean {
	return timePattern.test(value);
}

/** Splits a "YYYY-MM-DDTHH:mm" value (an `<input type="datetime-local">`), or null when invalid. */
export function splitLocalDateTime(value: string): { date: string; time: string } | null {
	const [date, time, ...rest] = value.split("T");
	if (rest.length > 0 || !date || !time || !parseIsoDate(date) || !isLocalTime(time)) return null;
	return { date, time };
}

/** True when the value is an IANA time zone this runtime knows, such as "Asia/Dhaka". */
export function isTimeZone(value: string): boolean {
	if (!value) return false;
	try {
		new Intl.DateTimeFormat("en-US", { timeZone: value });
		return true;
	} catch {
		return false;
	}
}

// Wall-clock fields of an instant in a time zone, read back as if they were UTC.
function wallClockAsUtc(instant: number, timeZone: string): number {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		hourCycle: "h23",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	}).formatToParts(new Date(instant));
	const field = (type: Intl.DateTimeFormatPartTypes) =>
		Number(parts.find(part => part.type === type)?.value);
	return Date.UTC(
		field("year"),
		field("month") - 1,
		field("day"),
		field("hour") % 24,
		field("minute"),
		field("second")
	);
}

/**
 * The instant at which it is `time` ("HH:mm") on `date` ("YYYY-MM-DD") in
 * `timeZone`. Null when any part is invalid.
 */
export function zonedDateTimeToInstant(date: string, time: string, timeZone: string): Date | null {
	const day = parseIsoDate(date);
	const clock = timePattern.exec(time);
	if (!day || !clock || !isTimeZone(timeZone)) return null;

	const wanted = Date.UTC(day.year, day.month - 1, day.day, Number(clock[1]), Number(clock[2]));
	// Guess with the offset at the wall-clock time, then correct once for a
	// daylight-saving change between the guess and the answer.
	let instant = wanted - (wallClockAsUtc(wanted, timeZone) - wanted);
	instant += wanted - wallClockAsUtc(instant, timeZone);
	return new Date(instant);
}

/** The local date ("YYYY-MM-DD") and time ("HH:mm") of an instant in `timeZone`. */
export function instantToZonedDateTime(
	instant: Date,
	timeZone: string
): { date: string; time: string } {
	const iso = new Date(wallClockAsUtc(instant.getTime(), timeZone)).toISOString();
	return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}
