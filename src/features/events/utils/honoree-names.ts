import type { EventLanguage } from "@/features/card-content/types/event-language";
import type { Honorees } from "@/features/invitations/schemas/event-schemas";

/**
 * The honorees' names on one line, as the events list shows them under the
 * title: "রাফি আহমেদ ও নাদিয়া ইসলাম", "Selim & Rina", or one name. Empty for
 * events with no honorees.
 */
export function honoreeNames(honorees: Honorees, language: EventLanguage): string {
	const and = language === "bn" ? " ও " : " & ";
	switch (honorees.type) {
		case "anniversary":
			return [honorees.partnerOne, honorees.partnerTwo].join(and);
		case "birthday":
			return honorees.name;
		case "other":
			return "";
		default:
			return [honorees.groom.name, honorees.bride.name].join(and);
	}
}
