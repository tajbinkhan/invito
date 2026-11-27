import type { EventLanguage } from "@/features/card-content/types/event-language";

const locale: Record<EventLanguage, string> = { bn: "bn-BD", en: "en-GB" };

/** A whole number in the event language: Bengali digits for Bengali events. */
export function formatNumber(value: number, language: EventLanguage): string {
	return new Intl.NumberFormat(locale[language], { useGrouping: false }).format(value);
}

const bengaliDigits = "০১২৩৪৫৬৭৮৯";

/** Text with its ASCII digits written in the event language, such as a phone number. */
export function localizeDigits(value: string, language: EventLanguage): string {
	if (language === "en") return value;
	return value.replace(/[0-9]/g, digit => bengaliDigits[Number(digit)]);
}

function partsOf(
	instant: Date,
	timeZone: string,
	localeTag: string,
	options: Intl.DateTimeFormatOptions
): Partial<Record<Intl.DateTimeFormatPartTypes, string>> {
	const parts = new Intl.DateTimeFormat(localeTag, { ...options, timeZone }).formatToParts(instant);
	return Object.fromEntries(parts.map(part => [part.type, part.value]));
}

/** "১২ ডিসেম্বর ২০২৬, শনিবার" or "Saturday, 12 December 2026", in the event's time zone. */
export function formatEventDate(instant: Date, timeZone: string, language: EventLanguage): string {
	const { day, month, year, weekday } = partsOf(instant, timeZone, locale[language], {
		day: "numeric",
		month: "long",
		year: "numeric",
		weekday: "long"
	});
	return language === "bn"
		? `${day} ${month} ${year}, ${weekday}`
		: `${weekday}, ${day} ${month} ${year}`;
}

// The Bengali part of the day, as written on invitation cards. Worked out here
// rather than taken from Intl, whose day periods differ between ICU versions.
function bengaliDayPeriod(hour: number): string {
	if (hour >= 4 && hour < 6) return "ভোর";
	if (hour >= 6 && hour < 12) return "সকাল";
	if (hour >= 12 && hour < 15) return "দুপুর";
	if (hour >= 15 && hour < 18) return "বিকাল";
	if (hour >= 18 && hour < 20) return "সন্ধ্যা";
	return "রাত";
}

/** "দুপুর ১:৩০ টা" or "1:30 PM", in the event's time zone. */
export function formatEventTime(instant: Date, timeZone: string, language: EventLanguage): string {
	const parts = partsOf(instant, timeZone, "en-US", {
		hour: "numeric",
		minute: "2-digit",
		hourCycle: "h23"
	});
	const hour = Number(parts.hour) % 24;
	const minute = Number(parts.minute);
	const twelveHour = hour % 12 === 0 ? 12 : hour % 12;
	const minutes = String(minute).padStart(2, "0");

	if (language === "en") {
		return `${twelveHour}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
	}
	return `${bengaliDayPeriod(hour)} ${localizeDigits(`${twelveHour}:${minutes}`, "bn")} টা`;
}

const bengaliOrdinalSuffix: Record<number, string> = {
	1: "ম",
	2: "য়",
	3: "য়",
	4: "র্থ",
	5: "ম",
	6: "ষ্ঠ",
	7: "ম",
	8: "ম",
	9: "ম",
	10: "ম"
};

const englishOrdinalSuffix: Record<Intl.LDMLPluralRule, string> = {
	one: "st",
	two: "nd",
	few: "rd",
	other: "th",
	zero: "th",
	many: "th"
};

/** "২৫তম" or "25th". */
export function formatOrdinal(value: number, language: EventLanguage): string {
	if (language === "bn") {
		return `${formatNumber(value, "bn")}${bengaliOrdinalSuffix[value] ?? "তম"}`;
	}
	const rule = new Intl.PluralRules("en-GB", { type: "ordinal" }).select(value);
	return `${value}${englishOrdinalSuffix[rule]}`;
}
