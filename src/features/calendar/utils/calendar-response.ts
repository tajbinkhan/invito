import { createHash } from "node:crypto";

import type { Invitations } from "@/features/invitations/utils/invitations";

import { buildIcs } from "./build-ics";

// Kept in step with the /i/[code] page's metadata, so the file stays out of
// search results and the code never leaks through a Referer header.
const privacyHeaders = {
	"X-Robots-Tag": "noindex, nofollow, noarchive",
	"Referrer-Policy": "no-referrer"
};

// The invitation code is the guest's only credential, and calendar UIDs get
// synced and shared. A hash of the code gives the same UID every time without
// carrying the code.
function calendarUid(code: string): string {
	return `${createHash("sha256").update(code).digest("hex")}@invito`;
}

/**
 * The response for /i/{code}/calendar.ics. It is the calendar file, or a 404
 * with no file for any code the guest page would call "no longer available".
 */
export async function buildCalendarResponse(
	invitations: Pick<Invitations, "openInvitation">,
	code: string,
	now: Date
): Promise<Response> {
	const result = await invitations.openInvitation(code);
	if (result.status !== "available") {
		return new Response(null, { status: 404, headers: privacyHeaders });
	}

	const { page } = result;
	const ics = buildIcs({
		uid: calendarUid(code),
		title: page.card.title,
		startsAt: page.startsAt,
		venueName: page.card.venueName,
		address: page.card.address,
		stamp: now
	});
	return new Response(ics, {
		headers: {
			...privacyHeaders,
			"Content-Type": "text/calendar; charset=utf-8",
			"Content-Disposition": 'attachment; filename="invitation.ics"',
			"Cache-Control": "no-store"
		}
	});
}
