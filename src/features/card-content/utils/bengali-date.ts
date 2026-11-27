import { parseIsoDate } from "./iso-date";
import { formatNumber } from "./format";

export type BengaliDate = {
	day: number;
	/** 1 = Boishakh, 12 = Choitro */
	month: number;
	year: number;
};

export const bengaliMonthNames = [
	"বৈশাখ",
	"জ্যৈষ্ঠ",
	"আষাঢ়",
	"শ্রাবণ",
	"ভাদ্র",
	"আশ্বিন",
	"কার্তিক",
	"অগ্রহায়ণ",
	"পৌষ",
	"মাঘ",
	"ফাল্গুন",
	"চৈত্র"
] as const;

const dayMs = 24 * 60 * 60 * 1000;

function isGregorianLeapYear(year: number): boolean {
	return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

// Month lengths of the Bengali year that starts on 14 April of `startYear`,
// following Bangladesh's revised calendar (2019): six months of 31 days, five
// of 30, and Falgun with 29 days, or 30 when its February is in a leap year.
function monthLengths(startYear: number): number[] {
	const falgun = isGregorianLeapYear(startYear + 1) ? 30 : 29;
	return [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, falgun, 30];
}

/** The Bengali date of a Gregorian calendar date ("YYYY-MM-DD"), or null when invalid. */
export function toBengaliDate(isoDate: string): BengaliDate | null {
	const parsed = parseIsoDate(isoDate);
	if (!parsed) return null;

	const time = Date.UTC(parsed.year, parsed.month - 1, parsed.day);
	const startYear = time >= Date.UTC(parsed.year, 3, 14) ? parsed.year : parsed.year - 1;
	let offset = Math.round((time - Date.UTC(startYear, 3, 14)) / dayMs);

	const lengths = monthLengths(startYear);
	let month = 0;
	while (offset >= lengths[month]) {
		offset -= lengths[month];
		month += 1;
	}
	return { day: offset + 1, month: month + 1, year: startYear - 593 };
}

/** "২৭ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ" for 2026-12-12, or "" when the date is invalid. */
export function formatBengaliDate(isoDate: string): string {
	const date = toBengaliDate(isoDate);
	if (!date) return "";
	const day = formatNumber(date.day, "bn");
	const year = formatNumber(date.year, "bn");
	return `${day} ${bengaliMonthNames[date.month - 1]} ${year} বঙ্গাব্দ`;
}
