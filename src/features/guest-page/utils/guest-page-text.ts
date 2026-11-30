import type { EventLanguage } from "@/features/card-content/types/event-language";

// The guest page's own text in each event language (ADR 0004: a typed
// dictionary, not next-intl, because the language comes from the event).
// Every language must have every key; TypeScript checks that. Numbers are
// formatted with formatNumber, so Bengali events get Bengali digits.

export type CountdownUnit = "days" | "hours" | "minutes" | "seconds";

export type GuestPageText = {
	/** Before the guest's name: "প্রিয় {name}". */
	dear: string;
	/** The greeting on the event link, which names no one. */
	unnamedGreeting: string;
	/** Name of the card for screen readers. */
	card: string;
	details: string;
	showDetails: string;
	/** After the countdown: "১২ দিন ... বাকি". */
	remaining: string;
	/** Instead of the countdown once the event has started. */
	started: string;
	/** Countdown unit after a number. */
	unit: (unit: CountdownUnit, count: number) => string;
	when: string;
	where: string;
	invitedBy: string;
	/** Heading over the card's special note in the details. */
	note: string;
	directions: string;
	addToCalendar: string;
	/** Under the turned-off Add to Calendar button in a preview. */
	calendarPreviewOff: string;
	call: string;
	/** Accessible name of an inviter's call button. */
	callInviter: (name: string) => string;
	/** Shown on the host's preview of the page. */
	preview: string;
	/** The full-screen view of the card, for reading it at a larger size. */
	cardView: { open: string; close: string; zoomIn: string; zoomOut: string };
	/** The sealed envelope the page opens with. `seal` is the word on the wax seal. */
	envelope: { region: string; seal: string; open: string; tapToOpen: string; skip: string };
	rsvp: RsvpText;
};

/** The RSVP tab and the answer in the closed panel. */
export type RsvpText = {
	/** The tab's label. */
	tab: string;
	/** The closed panel's button before the guest has answered. */
	open: string;
	/** The closed panel's button once RSVPs have closed and the guest never answered. */
	closedButton: string;
	question: string;
	yes: string;
	no: string;
	partySize: string;
	fewer: string;
	more: string;
	/** "You can bring up to {n} people, you included." */
	seatLimit: (seats: string, count: number) => string;
	/** "Please answer by {date}." */
	answerBy: (date: string) => string;
	send: string;
	chooseAnswer: string;
	/** The party size is not from 1 to the seat limit. */
	partySizeError: (seats: string) => string;
	thanks: string;
	/** Heading over the answer on record. */
	yourAnswer: string;
	/** "Coming, {n} people." */
	coming: (people: string, count: number) => string;
	notComing: string;
	/** The answer in the closed panel: "✓ ২ জন". */
	chipComing: (people: string, count: number) => string;
	chipNotComing: string;
	change: string;
	cancel: string;
	cancelled: string;
	closed: string;
	closedHelp: string;
	/** The closed panel for a guest who never answered. */
	closedNoAnswer: string;
	/** Asked before cancelling an answer, with the two buttons below it. */
	confirmCancel: string;
	confirmCancelYes: string;
	confirmCancelNo: string;
	previewOff: string;
	unavailable: string;
	failed: string;
	/** The event link's join form, with the visitor's name and optional phone number. */
	nameLabel: string;
	namePlaceholder: string;
	nameRequired: string;
	/** "Use at most {n} characters." */
	nameTooLong: (max: string) => string;
	phoneLabel: string;
	phonePlaceholder: string;
	phoneInvalid: string;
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
		unnamedGreeting: "আপনাকে সাদর আমন্ত্রণ",
		card: "আমন্ত্রণপত্র",
		details: "বিস্তারিত",
		showDetails: "বিস্তারিত দেখুন",
		remaining: "বাকি",
		started: "অনুষ্ঠান শুরু হয়ে গেছে",
		unit: unit => bengaliUnits[unit],
		when: "কবে",
		where: "কোথায়",
		invitedBy: "আমন্ত্রণে",
		note: "বিশেষ অনুরোধ",
		directions: "দিকনির্দেশনা",
		addToCalendar: "ক্যালেন্ডারে যোগ করুন",
		calendarPreviewOff: "প্রিভিউতে ক্যালেন্ডার ফাইল পাওয়া যায় না।",
		call: "কল করুন",
		callInviter: name => `${name}-কে কল করুন`,
		preview: "প্রিভিউ",
		cardView: {
			open: "পুরো কার্ড দেখুন",
			close: "বন্ধ করুন",
			zoomIn: "বড় করে দেখুন",
			zoomOut: "ছোট করে দেখুন"
		},
		envelope: {
			region: "আপনার আমন্ত্রণ",
			seal: "আমন্ত্রণ",
			open: "আমন্ত্রণ খুলুন",
			tapToOpen: "খুলতে ট্যাপ করুন",
			skip: "এড়িয়ে যান"
		},
		rsvp: {
			tab: "উপস্থিতি",
			open: "উপস্থিতি জানান",
			closedButton: "উত্তরের সময় শেষ",
			question: "আপনি কি আসছেন?",
			yes: "হ্যাঁ, আসছি",
			no: "দুঃখিত, আসতে পারছি না",
			partySize: "আপনিসহ কতজন আসছেন?",
			fewer: "একজন কম",
			more: "একজন বেশি",
			seatLimit: seats => `আপনিসহ সর্বোচ্চ ${seats} জন আসতে পারবেন।`,
			answerBy: date => `অনুগ্রহ করে ${date}-এর মধ্যে জানান।`,
			send: "উত্তর পাঠান",
			chooseAnswer: "একটি উত্তর বেছে নিন।",
			partySizeError: seats => `১ থেকে ${seats} জনের মধ্যে বেছে নিন।`,
			thanks: "ধন্যবাদ! আপনার উত্তর পেয়েছি।",
			yourAnswer: "আপনার উত্তর",
			coming: people => `আসছেন, ${people} জন`,
			notComing: "আসছেন না",
			chipComing: people => `✓ ${people} জন`,
			chipNotComing: "✕ আসছেন না",
			change: "উত্তর বদলান",
			cancel: "উত্তর বাতিল করুন",
			cancelled: "আপনার উত্তর বাতিল হয়েছে।",
			closed: "উত্তর দেওয়ার সময় শেষ।",
			closedHelp: "উত্তর বদলাতে যিনি আমন্ত্রণ জানিয়েছেন, তাঁর সঙ্গে যোগাযোগ করুন।",
			closedNoAnswer: "আসতে চাইলে যিনি আমন্ত্রণ জানিয়েছেন, তাঁর সঙ্গে যোগাযোগ করুন।",
			confirmCancel: "আপনার উত্তর বাতিল করবেন?",
			confirmCancelYes: "হ্যাঁ, বাতিল করুন",
			confirmCancelNo: "উত্তর রাখুন",
			previewOff: "প্রিভিউতে উত্তর পাঠানো যায় না।",
			unavailable: "এই আমন্ত্রণটি আর পাওয়া যাচ্ছে না।",
			failed: "উত্তর পাঠানো যায়নি। আবার চেষ্টা করুন।",
			nameLabel: "আপনার নাম",
			namePlaceholder: "আপনার পুরো নাম",
			nameRequired: "আপনার নাম লিখুন।",
			nameTooLong: max => `সর্বোচ্চ ${max} অক্ষরে লিখুন।`,
			phoneLabel: "ফোন নম্বর (ঐচ্ছিক)",
			phonePlaceholder: "যেমন 01711-000000",
			phoneInvalid: "সঠিক ফোন নম্বর লিখুন।"
		}
	},
	en: {
		dear: "Dear",
		unnamedGreeting: "You're invited",
		card: "Invitation card",
		details: "Details",
		showDetails: "Show details",
		remaining: "to go",
		started: "The celebration has begun",
		unit: (unit, count) => englishUnits[unit][count === 1 ? 0 : 1],
		when: "When",
		where: "Where",
		invitedBy: "Invited by",
		note: "A note from the hosts",
		directions: "Directions",
		addToCalendar: "Add to Calendar",
		calendarPreviewOff: "The calendar file is not available in a preview.",
		call: "Call",
		callInviter: name => `Call ${name}`,
		preview: "Preview",
		cardView: {
			open: "View the full card",
			close: "Close",
			zoomIn: "Zoom in",
			zoomOut: "Zoom out"
		},
		envelope: {
			region: "Your invitation",
			seal: "Invite",
			open: "Open the invite",
			tapToOpen: "Tap to open",
			skip: "Skip"
		},
		rsvp: {
			tab: "RSVP",
			open: "RSVP",
			closedButton: "RSVPs closed",
			question: "Will you come?",
			yes: "Yes, I'll come",
			no: "Sorry, I can't come",
			partySize: "How many people, you included?",
			fewer: "One fewer",
			more: "One more",
			seatLimit: (seats, count) =>
				`You can bring up to ${seats} ${count === 1 ? "person" : "people"}, you included.`,
			answerBy: date => `Please answer by ${date}.`,
			send: "Send answer",
			chooseAnswer: "Choose an answer.",
			partySizeError: seats => `Choose from 1 to ${seats} people.`,
			thanks: "Thank you! We have your answer.",
			yourAnswer: "Your answer",
			coming: (people, count) => `Coming, ${people} ${count === 1 ? "person" : "people"}`,
			notComing: "Not coming",
			chipComing: (people, count) => `✓ ${people} ${count === 1 ? "person" : "people"}`,
			chipNotComing: "✕ Not coming",
			change: "Change answer",
			cancel: "Cancel answer",
			cancelled: "Your answer was cancelled.",
			closed: "RSVPs are closed.",
			closedHelp: "To change your answer, contact the person who invited you.",
			closedNoAnswer: "If you plan to come, contact the person who invited you.",
			confirmCancel: "Cancel your answer?",
			confirmCancelYes: "Yes, cancel it",
			confirmCancelNo: "Keep my answer",
			previewOff: "RSVPs are off in a preview.",
			unavailable: "This invitation is no longer available.",
			failed: "Your answer could not be sent. Please try again.",
			nameLabel: "Your name",
			namePlaceholder: "Your full name",
			nameRequired: "Enter your name.",
			nameTooLong: max => `Use at most ${max} characters.`,
			phoneLabel: "Phone (optional)",
			phonePlaceholder: "For example 01711-000000",
			phoneInvalid: "Enter a valid phone number."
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
