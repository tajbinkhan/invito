import type { EventLanguage } from "./event-language";

// The one input every design draws. Designs never format dates or pick
// wording themselves: everything arrives here ready to print, in the event
// language. Build it with buildCardContent (src/features/invitations/utils).

export type CardVerse = { arabic: string; translation: string; reference: string };

export type CardHonorees =
	| {
			kind: "couple";
			first: { name: string; parents: string };
			second: { name: string; parents: string };
	  }
	| { kind: "pair"; first: string; second: string; milestone: string }
	| { kind: "person"; name: string; milestone: string }
	| { kind: "none" };

export type CardInviter = { name: string; relation: string; phone: string };

export type CardLabels = {
	date: string;
	time: string;
	venue: string;
	note: string;
	closing: string;
	contact: string;
	and: string;
};

export type CardContent = {
	language: EventLanguage;
	/** The Bismillah block: null when switched off. */
	bismillah: { text: string; verse: CardVerse | null } | null;
	title: string;
	greeting: string;
	honorees: CardHonorees;
	dateLabel: string;
	/** Only on Bengali cards; "" otherwise. */
	bengaliDate: string;
	timeLabel: string;
	venueName: string;
	address: string;
	note: string;
	inviters: CardInviter[];
	labels: CardLabels;
};
