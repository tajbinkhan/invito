import type { EventDetails, Honorees } from "@/features/invitations/schemas/event-schemas";
import { matchHonorees } from "@/features/invitations/utils/honoree-shape";

function toHonoreesPayload(honorees: Honorees): Honorees {
	return matchHonorees<Honorees>(honorees, {
		couple: ({ type, groom, bride }) => ({
			type,
			groom: { name: groom.name, parents: groom.parents },
			bride: { name: bride.name, parents: bride.parents }
		}),
		anniversary: ({ partnerOne, partnerTwo, years }) => ({
			type: "anniversary",
			partnerOne,
			partnerTwo,
			years
		}),
		birthday: ({ name, age }) => ({ type: "birthday", name, age }),
		none: () => ({ type: "other" })
	});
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
