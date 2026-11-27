import type { DefaultValues } from "react-hook-form";

import type { EventLanguage } from "@/features/card-content/types/event-language";
import type { EventType } from "@/features/card-content/types/event-type";
import { defaultBismillah, defaultWording } from "@/features/card-content/utils/default-wording";
import type { EventDetailsInput, Honorees } from "@/features/invitations/schemas/event-schemas";
import { forHonoreeShape } from "@/features/invitations/utils/honoree-shape";

export const defaultTimeZone = "Asia/Dhaka";
export const defaultSeatLimit = 2;

type EmptyHonorees = DefaultValues<{ honorees: Honorees }>["honorees"];

function emptyHonorees(eventType: EventType): EmptyHonorees {
	return forHonoreeShape<EmptyHonorees>(eventType, {
		couple: type => ({
			type,
			groom: { name: "", parents: "" },
			bride: { name: "", parents: "" }
		}),
		// years stays empty until the host types it
		anniversary: () => ({ type: "anniversary", partnerOne: "", partnerTwo: "" }),
		birthday: () => ({ type: "birthday", name: "" }),
		none: () => ({ type: "other" })
	});
}

/** The event form's starting values for a new event of this type and language. */
export function newEventDetails(
	eventType: EventType,
	language: EventLanguage
): DefaultValues<EventDetailsInput> {
	const wording = defaultWording(eventType, language);
	return {
		eventType,
		language,
		title: wording.title,
		greeting: wording.greeting,
		honorees: emptyHonorees(eventType),
		date: "",
		startTime: "",
		timeZone: defaultTimeZone,
		venueName: "",
		address: "",
		mapsUrl: "",
		inviters: [{ name: "", relation: "", phone: "" }],
		note: "",
		bismillah: defaultBismillah(eventType),
		bengaliDate: "",
		rsvpDeadline: "",
		defaultSeatLimit
	};
}
