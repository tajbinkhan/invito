import type { Invitations } from "@/features/invitations/utils/invitations";

import { buildIcs } from "./build-ics";

/**
 * The response for /i/{code}/calendar.ics: the calendar file, or a 404 with
 * no file for any code the guest page would call "no longer available".
 */
export async function buildCalendarResponse(
	invitations: Pick<Invitations, "openInvitation">,
	code: string,
	now: Date
): Promise<Response> {
	const result = await invitations.openInvitation(code);
	if (result.status !== "available") return new Response(null, { status: 404 });

	const { page } = result;
	const ics = buildIcs({
		uid: `${code}@invito`,
		title: page.card.title,
		startsAt: page.startsAt,
		venueName: page.card.venueName,
		address: page.card.address,
		stamp: now
	});
	return new Response(ics, {
		headers: {
			"Content-Type": "text/calendar; charset=utf-8",
			"Content-Disposition": 'attachment; filename="invitation.ics"',
			"Cache-Control": "no-store"
		}
	});
}
