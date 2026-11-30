// The cookie that sends a returning visitor from the event link to their own
// invitation (ADR 0008). It holds the invitation code of the guest this
// browser joined as. Its path is the event link's own address, so the browser
// sends it only to that link, and a reset (a new address) never sees it. The
// page still checks the code against the event's guests before using it.

export const eventLinkCookieName = "invito-event-link-guest";

/** A year, long enough to outlast the event, under browsers' 400-day cap. */
const maxAgeSeconds = 60 * 60 * 24 * 365;

export type EventLinkCookieOptions = {
	httpOnly: true;
	sameSite: "lax";
	secure: boolean;
	path: string;
	maxAge: number;
};

/** The cookie's options for the event link with this code. */
export function eventLinkCookieOptions(code: string): EventLinkCookieOptions {
	return {
		httpOnly: true,
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		path: `/e/${code}`,
		maxAge: maxAgeSeconds
	};
}
