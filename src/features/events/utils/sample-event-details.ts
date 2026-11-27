import { defaultSeatLimit, defaultTimeZone } from "./new-event-details";
import type { EventLanguage } from "@/features/card-content/types/event-language";
import type { EventType } from "@/features/card-content/types/event-type";
import { defaultBismillah, defaultWording } from "@/features/card-content/utils/default-wording";
import type { EventDetails, Honorees } from "@/features/invitations/schemas/event-schemas";

// Sample content the design picker fills every design with, so a host sees
// how a card of their event type will look. The names, venue and phone are
// invented. Never put real people's details here.

type SampleText = {
	groom: { name: string; parents: string };
	bride: { name: string; parents: string };
	partners: [string, string];
	birthdayName: string;
	venueName: string;
	address: string;
	inviterName: string;
	/** The inviter's relation to the honorees, by kind of event. */
	relation: Record<"couple" | "anniversary" | "birthday" | "other", string>;
	note: string;
};

const sampleText: Record<EventLanguage, SampleText> = {
	bn: {
		groom: { name: "রাফি আহমেদ", parents: "পিতা: করিম আহমেদ · মাতা: সালমা আহমেদ" },
		bride: { name: "নাদিয়া ইসলাম", parents: "পিতা: আবদুল ইসলাম · মাতা: রোকসানা ইসলাম" },
		partners: ["সেলিম হোসেন", "রিনা হোসেন"],
		birthdayName: "তানিয়া",
		venueName: "শাপলা কনভেনশন হল",
		address: "বাড়ি ১২, রোড ৪, ঢাকা",
		inviterName: "করিম আহমেদ",
		relation: { couple: "বরের পিতা", anniversary: "ছেলে", birthday: "পিতা", other: "" },
		note: "অনুগ্রহ করে কোনো উপহার আনবেন না। আপনার উপস্থিতিই আমাদের সবচেয়ে বড় উপহার।"
	},
	en: {
		groom: { name: "Rafi Ahmed", parents: "Son of Karim and Salma Ahmed" },
		bride: { name: "Nadia Islam", parents: "Daughter of Abdul and Roksana Islam" },
		partners: ["Selim Hossain", "Rina Hossain"],
		birthdayName: "Tania",
		venueName: "Shapla Convention Hall",
		address: "House 12, Road 4, Dhaka",
		inviterName: "Karim Ahmed",
		relation: { couple: "Father of the groom", anniversary: "Son", birthday: "Father", other: "" },
		note: "Kindly do not bring gifts. Your presence is the greatest gift to us."
	}
};

function sampleHonorees(eventType: EventType, text: SampleText): Honorees {
	switch (eventType) {
		case "wedding":
		case "walima":
		case "holud":
		case "engagement":
			return { type: eventType, groom: text.groom, bride: text.bride };
		case "anniversary":
			return {
				type: "anniversary",
				partnerOne: text.partners[0],
				partnerTwo: text.partners[1],
				years: 25
			};
		case "birthday":
			return { type: "birthday", name: text.birthdayName, age: 5 };
		case "other":
			return { type: "other" };
	}
}

function sampleRelation(eventType: EventType, text: SampleText): string {
	switch (eventType) {
		case "wedding":
		case "walima":
		case "holud":
		case "engagement":
			return text.relation.couple;
		case "anniversary":
		case "birthday":
		case "other":
			return text.relation[eventType];
	}
}

/** Complete, valid event details with sample content for this event type and language. */
export function sampleEventDetails(eventType: EventType, language: EventLanguage): EventDetails {
	const text = sampleText[language];
	const wording = defaultWording(eventType, language);
	return {
		eventType,
		language,
		title: wording.title,
		greeting: wording.greeting,
		honorees: sampleHonorees(eventType, text),
		date: "2026-12-12",
		startTime: "13:30",
		timeZone: defaultTimeZone,
		venueName: text.venueName,
		address: text.address,
		mapsUrl: "",
		inviters: [
			{ name: text.inviterName, relation: sampleRelation(eventType, text), phone: "01700-000000" }
		],
		note: text.note,
		bismillah: defaultBismillah(eventType),
		bengaliDate: "",
		rsvpDeadline: "",
		defaultSeatLimit
	};
}
