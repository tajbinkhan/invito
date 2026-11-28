// How soon an event is, in calendar days in the event's own time zone, so a
// host abroad sees the same count as the guests at the venue.

const dayFormatter = (timeZone: string) =>
	new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });

/** Days since 1970-01-01 of the calendar day the instant falls on in the time zone. */
function calendarDay(instant: Date, timeZone: string): number {
	const [year, month, day] = dayFormatter(timeZone).format(instant).split("-").map(Number);
	return Date.UTC(year, month - 1, day) / 86_400_000;
}

/** Whole calendar days from now to the event, in the event's time zone. Negative once the day has passed. */
export function calendarDaysUntil(startsAt: Date, timeZone: string, now: Date): number {
	return calendarDay(startsAt, timeZone) - calendarDay(now, timeZone);
}

/** "Today", "Tomorrow", "In 14 days", or "Started" once the start time has passed. */
export function describeDaysUntil(startsAt: Date, timeZone: string, now: Date): string {
	if (startsAt.getTime() <= now.getTime()) return "Started";
	const days = calendarDaysUntil(startsAt, timeZone, now);
	if (days <= 0) return "Today";
	if (days === 1) return "Tomorrow";
	return `In ${days} days`;
}
