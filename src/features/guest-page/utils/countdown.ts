import { type CountdownUnit, guestPageText } from "./guest-page-text";
import type { EventLanguage } from "@/features/card-content/types/event-language";
import { formatNumber } from "@/features/card-content/utils/format";

export type Countdown = Record<CountdownUnit, number>;

const second = 1000;
const minute = 60 * second;
const hour = 60 * minute;
const day = 24 * hour;

/**
 * Time left until the event starts, or null once it has started. `startsAt`
 * is an instant already worked out in the event's time zone, so the guest's
 * own time zone does not change the answer.
 */
export function countdownTo(startsAt: Date, now: Date): Countdown | null {
	const left = startsAt.getTime() - now.getTime();
	if (left <= 0) return null;
	const whole = Math.floor(left / second) * second;
	return {
		days: Math.floor(whole / day),
		hours: Math.floor((whole % day) / hour),
		minutes: Math.floor((whole % hour) / minute),
		seconds: Math.floor((whole % minute) / second)
	};
}

const units: CountdownUnit[] = ["days", "hours", "minutes", "seconds"];

/** Each countdown number with its unit, in the event language. */
export function formatCountdown(
	countdown: Countdown,
	language: EventLanguage
): { value: string; unit: string }[] {
	const text = guestPageText[language];
	return units.map(unit => ({
		value: formatNumber(countdown[unit], language),
		unit: text.unit(unit, countdown[unit])
	}));
}
