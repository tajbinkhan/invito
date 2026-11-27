import { io } from "next/cache";
import type { NextRequest } from "next/server";

import { buildCalendarResponse } from "@/features/calendar/utils/calendar-response";
import { invitations } from "@/features/invitations/utils/app-invitations";

export async function GET(_request: NextRequest, context: RouteContext<"/i/[code]/calendar.ics">) {
	const { code } = await context.params;
	// Request time only: the clock and the database must not run during prerender.
	await io();
	return buildCalendarResponse(invitations, code, new Date());
}
