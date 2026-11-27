import type { EventDetails, Honorees } from "@/features/invitations/schemas/event-schemas";

import type { EventType } from "@/features/card-content/types/event-type";

// Sample data is invented. Never copy real names, phones or addresses from the
// reference cards or the prototype branch into tests.

export function buildHonorees(eventType: EventType): Honorees {
	switch (eventType) {
		case "wedding":
		case "walima":
		case "holud":
		case "engagement":
			return {
				type: eventType,
				groom: { name: "Rafiq Ahmed", parents: "Father: Karim Ahmed" },
				bride: { name: "Nadia Islam", parents: "" }
			};
		case "anniversary":
			return { type: "anniversary", partnerOne: "Selim", partnerTwo: "Rina", years: 25 };
		case "birthday":
			return { type: "birthday", name: "Tania", age: 5 };
		case "other":
			return { type: "other" };
	}
}

/** Valid event details: a Bengali walima in Dhaka unless overridden. */
export function buildEventDetails(overrides: Partial<EventDetails> = {}): EventDetails {
	const eventType = overrides.eventType ?? "walima";
	return {
		eventType,
		language: "bn",
		title: "ওয়ালিমার দাওয়াত",
		greeting: "আসসালামু আলাইকুম।\nআপনাকে সপরিবারে আমন্ত্রণ জানাচ্ছি।",
		honorees: buildHonorees(eventType),
		date: "2026-12-12",
		startTime: "13:30",
		timeZone: "Asia/Dhaka",
		venueName: "Sample Community Hall",
		address: "12 Example Road, Dhaka",
		mapsUrl: "",
		inviters: [{ name: "Karim Ahmed", relation: "Groom's father", phone: "01700-000000" }],
		note: "",
		bismillah: true,
		bengaliDate: "",
		rsvpDeadline: "",
		defaultSeatLimit: 2,
		...overrides
	};
}
