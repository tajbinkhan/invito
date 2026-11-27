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
