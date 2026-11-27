import type { CardContent, CardHonorees } from "@/features/card-content/types/card-content";
import type { EventLanguage } from "@/features/card-content/types/event-language";
import { formatBengaliDate } from "@/features/card-content/utils/bengali-date";
import {
	bismillahText,
	cardLabels,
	marriageVerse,
	milestoneWords
} from "@/features/card-content/utils/card-text";
import {
	formatEventDate,
	formatEventTime,
	formatOrdinal,
	localizeDigits
} from "@/features/card-content/utils/format";
import type { EventDetails, Honorees } from "@/features/invitations/schemas/event-schemas";
import { honoreeShape, matchHonorees } from "@/features/invitations/utils/honoree-shape";
import { zonedDateTimeToInstant } from "@/features/invitations/utils/zoned-time";

// "" until the live preview has a whole number to print.
function milestone(count: number | undefined, word: string, language: EventLanguage): string {
	if (count === undefined || !Number.isInteger(count) || count < 1) return "";
	return `${formatOrdinal(count, language)} ${word}`;
}

function toCardHonorees(honorees: Honorees, language: EventLanguage): CardHonorees {
	const words = milestoneWords[language];
	return matchHonorees<CardHonorees>(honorees, {
		couple: ({ groom, bride }) => ({ kind: "couple", first: groom, second: bride }),
		anniversary: ({ partnerOne, partnerTwo, years }) => ({
			kind: "pair",
			first: partnerOne,
			second: partnerTwo,
			milestone: milestone(years, words.anniversary, language)
		}),
		birthday: ({ name, age }) => ({
			kind: "person",
			name,
			milestone: milestone(age, words.birthday, language)
		}),
		none: () => ({ kind: "none" })
	});
}

// Events that celebrate a marriage print the marriage verse under the Bismillah.
function celebratesMarriage(honorees: Honorees): boolean {
	const shape = honoreeShape(honorees.type);
	return shape === "couple" || shape === "anniversary";
}

/**
 * Everything a design prints, from the event details. It also takes the
 * event form's unfinished values, for the live preview. Lines that cannot be
 * worked out yet (no date picked) come back empty.
 */
export function buildCardContent(details: EventDetails): CardContent {
	const { language } = details;
	const startsAt = zonedDateTimeToInstant(details.date, details.startTime, details.timeZone);
	const calculatedBengaliDate = language === "bn" ? formatBengaliDate(details.date) : "";

	return {
		language,
		bismillah: details.bismillah
			? {
					text: bismillahText,
					verse: celebratesMarriage(details.honorees) ? marriageVerse[language] : null
				}
			: null,
		title: details.title.trim(),
		greeting: details.greeting.trim(),
		honorees: toCardHonorees(details.honorees, language),
		dateLabel: startsAt ? formatEventDate(startsAt, details.timeZone, language) : "",
		bengaliDate: language === "bn" ? details.bengaliDate.trim() || calculatedBengaliDate : "",
		timeLabel: startsAt ? formatEventTime(startsAt, details.timeZone, language) : "",
		venueName: details.venueName.trim(),
		address: details.address.trim(),
		note: details.note.trim(),
		inviters: details.inviters
			.filter(entry => entry.name.trim() !== "")
			.map(entry => ({
				name: entry.name.trim(),
				relation: entry.relation.trim(),
				phone: localizeDigits(entry.phone.trim(), language)
			})),
		labels: cardLabels[language]
	};
}
