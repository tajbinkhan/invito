import type { EventDetails, Honorees } from "@/features/invitations/schemas/event-schemas";

function toHonoreesPayload(honorees: Honorees): Honorees {
	switch (honorees.type) {
		case "wedding":
		case "walima":
		case "holud":
		case "engagement":
			return {
				type: honorees.type,
				groom: { name: honorees.groom.name, parents: honorees.groom.parents },
				bride: { name: honorees.bride.name, parents: honorees.bride.parents }
			};
		case "anniversary":
			return {
				type: "anniversary",
				partnerOne: honorees.partnerOne,
				partnerTwo: honorees.partnerTwo,
				years: honorees.years
			};
		case "birthday":
			return { type: "birthday", name: honorees.name, age: honorees.age };
		case "other":
			return { type: "other" };
	}
}

/** The event form's values as the Server Action payload, field by field. */
export function toEventDetailsPayload(values: EventDetails): EventDetails {
	return {
		eventType: values.eventType,
		language: values.language,
		title: values.title,
		greeting: values.greeting,
		honorees: toHonoreesPayload(values.honorees),
		date: values.date,
		startTime: values.startTime,
		timeZone: values.timeZone,
		venueName: values.venueName,
		address: values.address,
		mapsUrl: values.mapsUrl,
		inviters: values.inviters.map(entry => ({
			name: entry.name,
			relation: entry.relation,
			phone: entry.phone
		})),
		note: values.note,
		bismillah: values.bismillah,
		bengaliDate: values.bengaliDate,
		rsvpDeadline: values.rsvpDeadline,
		defaultSeatLimit: values.defaultSeatLimit
	};
}
