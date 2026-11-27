import { io } from "next/cache";
import type { NextRequest } from "next/server";

import { getCurrentHost } from "@/features/auth/utils/session";
import { buildGuestCsvResponse } from "@/features/guests/utils/guest-csv-response";
import { invitations } from "@/features/invitations/utils/app-invitations";

export async function GET(
	_request: NextRequest,
	context: RouteContext<"/events/[eventId]/guests.csv">
) {
	const { eventId } = await context.params;
	// Request time only: the session and the database must not run during prerender.
	await io();
	// The host comes from the session, never from the request.
	const host = await getCurrentHost();
	return buildGuestCsvResponse(invitations, host?.id ?? null, eventId);
}
