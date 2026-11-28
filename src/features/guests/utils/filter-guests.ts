import type { GuestRow } from "./guest-row";

// Narrowing the host's guest list: one filter chip at a time, plus a search
// over names and phone numbers.

export const guestFilters = [
	"all",
	"not-sent",
	"no-answer",
	"coming",
	"not-coming",
	"over-limit"
] as const;

export type GuestFilter = (typeof guestFilters)[number];

export const guestFilterLabels: Record<GuestFilter, string> = {
	all: "All",
	"not-sent": "Not sent",
	"no-answer": "No answer",
	coming: "Coming",
	"not-coming": "Not coming",
	"over-limit": "Over seat limit"
};

function matchesFilter(guest: GuestRow, filter: GuestFilter): boolean {
	switch (filter) {
		case "all":
			return true;
		case "not-sent":
			return !guest.sent;
		case "no-answer":
			return guest.rsvp === null;
		case "coming":
			return guest.rsvp?.attending === true;
		case "not-coming":
			return guest.rsvp?.attending === false;
		case "over-limit":
			return guest.overLimit;
	}
}

const digitsOnly = (text: string) => text.replace(/\D/g, "");

function matchesQuery(guest: GuestRow, query: string): boolean {
	const trimmed = query.trim().toLowerCase();
	if (trimmed === "") return true;
	if (guest.name.toLowerCase().includes(trimmed)) return true;
	// "01711 234" finds 01711-234567: compare digits only, and only when the query has some.
	const queryDigits = digitsOnly(trimmed);
	return queryDigits !== "" && digitsOnly(guest.phone).includes(queryDigits);
}

/** The guests that match both the filter and the search, in their original order. */
export function filterGuests(guests: GuestRow[], filter: GuestFilter, query: string): GuestRow[] {
	return guests.filter(guest => matchesFilter(guest, filter) && matchesQuery(guest, query));
}

/** How many guests each filter would show, for the counts on the chips. */
export function countGuestsByFilter(guests: GuestRow[]): Record<GuestFilter, number> {
	return Object.fromEntries(
		guestFilters.map(filter => [
			filter,
			guests.filter(guest => matchesFilter(guest, filter)).length
		])
	) as Record<GuestFilter, number>;
}
