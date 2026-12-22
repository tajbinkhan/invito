import type { EventLanguage } from "@/features/card-content/types/event-language";

// The message the host sends each guest with their invitation link. The host
// writes it once per event as a template; each guest's copy fills in the
// placeholders below.

export const shareMessagePlaceholders = {
	guest: "{guest}",
	event: "{event}",
	link: "{link}"
} as const;

const defaultTemplates: Record<EventLanguage, string> = {
	bn: "প্রিয় {guest},\n\n{event}\n\nআপনার ব্যক্তিগত আমন্ত্রণপত্রটি এখানে দেখুন:\n{link}",
	en: "Dear {guest},\n\n{event}\n\nPlease open your personal invitation here:\n{link}"
};

/** The message an event starts with, in the event language. */
export function defaultShareTemplate(language: EventLanguage): string {
	return defaultTemplates[language];
}

const defaultReminderTemplates: Record<EventLanguage, string> = {
	bn: "প্রিয় {guest},\n\n{event}\n\nআপনার উত্তরটি এখনো পাইনি। আসতে পারবেন কি না, অনুগ্রহ করে এখানে জানিয়ে দিন:\n{link}",
	en: "Dear {guest},\n\n{event}\n\nWe haven't had your answer yet. Please let us know here if you can come:\n{link}"
};

/** The reminder an event starts with, in the event language. */
export function defaultReminderTemplate(language: EventLanguage): string {
	return defaultReminderTemplates[language];
}

export type ShareMessageInput = {
	template: string;
	guestName: string;
	eventTitle: string;
	/** The guest's full invitation link. */
	link: string;
};

const placeholderPattern = /\{(guest|event|link)\}/g;

/**
 * One guest's message: the template with {guest}, {event} and {link} filled
 * in. Filled-in text is never read again, so a name with braces stays as it
 * is. A template without {link} gets the link on a line of its own, so the
 * guest always receives it.
 */
export function buildShareMessage({
	template,
	guestName,
	eventTitle,
	link
}: ShareMessageInput): string {
	const values: Record<string, string> = { guest: guestName, event: eventTitle, link };
	const message = template.replace(placeholderPattern, (_, name: string) => values[name]);
	return template.includes(shareMessagePlaceholders.link) ? message : `${message}\n${link}`;
}

/** The event's share settings, in the shape getShareSettings returns them. */
export type EventLinkMessageSettings = {
	/** The host's own message, or the default one in the event language. */
	template: string;
	/** True while the host has not written their own message. */
	isDefault: boolean;
	language: EventLanguage;
	eventTitle: string;
};

// The event link goes to many people at once, so its default greets no one,
// in the same words as the event link page's greeting.
const defaultEventLinkTemplates: Record<EventLanguage, string> = {
	bn: "আপনাকে সাদর আমন্ত্রণ।\n\n{event}\n\nআমন্ত্রণপত্রটি এখানে দেখুন:\n{link}",
	en: "You're invited!\n\n{event}\n\nPlease open the invitation here:\n{link}"
};

// A line that only greets the guest, with {guest}, no other placeholder and
// nothing but punctuation after it, as in "Dear {guest}," or "প্রিয় {guest},".
const greetingLinePattern = /^[^{}]*\{guest\}[^\p{L}\p{M}\p{N}{}]*$/u;

/** The template with every {guest} taken out, so no one is greeted by name. */
function withoutGuest(template: string): string {
	const lines = template.split("\n");
	const kept: string[] = [];
	for (let index = 0; index < lines.length; index++) {
		if (greetingLinePattern.test(lines[index])) {
			if (lines[index + 1]?.trim() === "") index++;
			continue;
		}
		kept.push(withoutGuestInSentence(lines[index]));
	}
	return kept.join("\n");
}

// A greeting word and {guest} that open a line and end in a comma, as in
// "Dear {guest}, you're" or "প্রিয় {guest}, আপনি". The first letter after
// them is kept, to start the line again in capitals.
const openingGreetingPattern = /^([ \t]*)[^\s{},]+[ \t]+\{guest\}[ \t]*,[ \t]*(\S)/;

/**
 * One line with {guest} taken out of its sentence, along with the comma or
 * space that set the name off. "Join us, {guest}, at" becomes "Join us, at",
 * "Hi {guest}!" becomes "Hi!" and "{guest}, you are" becomes "you are". A
 * greeting word before the name goes too, so "Dear {guest}, you're" becomes
 * "You're".
 */
function withoutGuestInSentence(line: string): string {
	return line
		.replace(
			openingGreetingPattern,
			(_, indent: string, first: string) => `${indent}${first.toUpperCase()}`
		)
		.replace(/,[ \t]*\{guest\}[ \t]*(?=,)/g, "")
		.replace(/,[ \t]*\{guest\}/g, "")
		.replace(/^([ \t]*)\{guest\}[ \t]*,?[ \t]*/, "$1")
		.replace(/[ \t]*\{guest\}/g, "");
}

/**
 * The message for sharing the event link, filled in like a guest's message.
 * It is the host's message without the {guest} greeting, or the unnamed
 * default in the event language when the host has not written one or left
 * only blank space.
 */
export function buildEventLinkMessage(
	{ template, isDefault, language, eventTitle }: EventLinkMessageSettings,
	link: string
): string {
	const own = !isDefault && template.trim() !== "";
	return buildShareMessage({
		template: own ? withoutGuest(template) : defaultEventLinkTemplates[language],
		guestName: "",
		eventTitle,
		link
	});
}
