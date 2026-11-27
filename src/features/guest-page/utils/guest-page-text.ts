import type { EventLanguage } from "@/features/card-content/types/event-language";

// The guest page's own text in each event language (ADR 0004: a typed
// dictionary, not next-intl, because the language comes from the event).
// Every language must have every key; TypeScript checks that. Numbers are
// formatted with formatNumber, so Bengali events get Bengali digits.

export type CountdownUnit = "days" | "hours" | "minutes" | "seconds";

export type GuestPageText = {
	/** Before the guest's name: "প্রিয় {name}". */
	dear: string;
	/** Name of the card for screen readers. */
	card: string;
	details: string;
	showDetails: string;
	closeDetails: string;
	/** After the countdown: "১২ দিন ... বাকি". */
	remaining: string;
	/** Instead of the countdown once the event has started. */
	started: string;
	/** Countdown unit after a number. */
	unit: (unit: CountdownUnit, count: number) => string;
	when: string;
	where: string;
	invitedBy: string;
	directions: string;
	addToCalendar: string;
	call: string;
	/** Accessible name of an inviter's call button. */
	callInviter: (name: string) => string;
	/** Shown on the host's preview of the page. */
	preview: string;
	/** The sealed envelope the page opens with. */
	envelope: { region: string; open: string; tapToOpen: string; skip: string };
};

const bengaliUnits: Record<CountdownUnit, string> = {
	days: "দিন",
	hours: "ঘণ্টা",
	minutes: "মিনিট",
	seconds: "সেকেন্ড"
};

const englishUnits: Record<CountdownUnit, [one: string, other: string]> = {
	days: ["day", "days"],
	hours: ["hour", "hours"],
	minutes: ["minute", "minutes"],
	seconds: ["second", "seconds"]
};

export const guestPageText: Record<EventLanguage, GuestPageText> = {
	bn: {
		dear: "প্রিয়",
		card: "আমন্ত্রণপত্র",
		details: "বিস্তারিত",
		showDetails: "বিস্তারিত দেখুন",
		closeDetails: "বন্ধ করুন",
		remaining: "বাকি",
		started: "অনুষ্ঠান শুরু হয়ে গেছে",
		unit: unit => bengaliUnits[unit],
		when: "কবে",
		where: "কোথায়",
		invitedBy: "আমন্ত্রণে",
		directions: "দিকনির্দেশনা",
		addToCalendar: "ক্যালেন্ডারে যোগ করুন",
		call: "কল করুন",
		callInviter: name => `${name}-কে কল করুন`,
		preview: "প্রিভিউ",
		envelope: {
			region: "আপনার আমন্ত্রণ",
			open: "খামটি খুলুন",
			tapToOpen: "খুলতে ট্যাপ করুন",
			skip: "এড়িয়ে যান"
		}
	},
	en: {
		dear: "Dear",
		card: "Invitation card",
		details: "Details",
		showDetails: "Show details",
		closeDetails: "Close",
		remaining: "to go",
		started: "The celebration has begun",
		unit: (unit, count) => englishUnits[unit][count === 1 ? 0 : 1],
		when: "When",
		where: "Where",
		invitedBy: "Invited by",
		directions: "Directions",
		addToCalendar: "Add to Calendar",
		call: "Call",
		callInviter: name => `Call ${name}`,
		preview: "Preview",
		envelope: {
			region: "Your invitation",
			open: "Open the envelope",
			tapToOpen: "Tap to open",
			skip: "Skip"
		}
	}
};

/**
 * The page for a link that does not work (unknown code, removed guest, draft
 * or deleted event). The event, and so its language, is unknown: both languages.
 */
export const unavailableText: Record<EventLanguage, { title: string; body: string }> = {
	bn: {
		title: "এই আমন্ত্রণটি আর পাওয়া যাচ্ছে না",
		body: "লিংকটি হয়তো বদলে গেছে। যিনি আপনাকে আমন্ত্রণ জানিয়েছেন, তাঁর সঙ্গে যোগাযোগ করুন।"
	},
	en: {
		title: "This invitation is no longer available",
		body: "The link may have changed. Please contact the person who invited you."
	}
};
