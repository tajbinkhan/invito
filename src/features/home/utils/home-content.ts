import { type EventType, eventTypeNames } from "@/features/card-content/types/event-type";

export type Occasion = { type: EventType; name: string; bengaliName: string };

// Every event type except "other", with the Bengali name people search for.
export const occasions: Occasion[] = [
	{ type: "wedding", name: eventTypeNames.wedding, bengaliName: "বিয়ে" },
	{ type: "walima", name: eventTypeNames.walima, bengaliName: "ওয়ালিমা" },
	{ type: "holud", name: "Gaye holud", bengaliName: "গায়ে হলুদ" },
	{ type: "engagement", name: eventTypeNames.engagement, bengaliName: "বাগদান" },
	{ type: "anniversary", name: eventTypeNames.anniversary, bengaliName: "বিবাহবার্ষিকী" },
	{ type: "birthday", name: eventTypeNames.birthday, bengaliName: "জন্মদিন" }
];

export type FaqItem = { question: string; answer: string };

// Shown on the home page and sent to search engines as FAQPage data, so the
// two always match. Keep every answer true to what the app does.
export const faq: FaqItem[] = [
	{
		question: "What is Invito?",
		answer:
			"Invito makes a digital invitation card for your event and gives every guest a personal link to it. The guest opens the link on their phone, sees the card addressed to them by name, and tells you if they are coming."
	},
	{
		question: "Which events can I make a card for?",
		answer:
			"Weddings, walimas, gaye holud, engagements, anniversaries and birthdays each start with their own wording. For anything else, pick Other. You can change the title and greeting on any card."
	},
	{
		question: "Can the invitation card be in Bengali?",
		answer:
			"Yes. Each event's card is written in Bengali or English. Bengali cards also show the date in the Bengali calendar, worked out from the event date. Wedding, walima and holud cards can open with the Bismillah and a Quran verse."
	},
	{
		question: "How do I send the invitations on WhatsApp?",
		answer:
			"Add your guests one at a time or paste a whole list. Each guest in the list has a WhatsApp button that opens WhatsApp with your message and their personal link, straight to their chat when you saved their phone number. You can also copy the link and send it any other way."
	},
	{
		question: "Do guests need an account or an app?",
		answer:
			"No. The link opens in the phone's browser. Guests can see the venue on a map, add the event to their calendar and RSVP without signing up."
	},
	{
		question: "How do I see who is coming?",
		answer:
			"Your guest list shows who has opened their invitation, who is coming and how many people each guest is bringing, with totals at the top. A day after you send an invitation, a guest who hasn't answered gets a Remind button, which opens WhatsApp with a reminder and their link. You can set a seat limit and an RSVP deadline, and download the list as a CSV file."
	}
];
