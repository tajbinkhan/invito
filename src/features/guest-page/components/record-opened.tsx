"use client";

import { useEffect } from "react";

import { recordOpenedAction } from "@/features/invitations/actions/invitation-actions";

/**
 * Tells the server the guest opened their invitation. It runs in the browser
 * after the page loads, never during the server render, so link-preview
 * fetches (WhatsApp does not run scripts) never count. The server records
 * the first time only and never for the event's host, so running again
 * (Strict Mode, a route shown again from <Activity>) changes nothing.
 */
export function RecordOpened({ code }: { code: string }) {
	useEffect(() => {
		void recordOpenedAction(code);
	}, [code]);

	return null;
}
