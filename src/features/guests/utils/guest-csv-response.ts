import { toCsv } from "./to-csv";
import type { GuestExport, GuestJoinedVia } from "@/features/invitations/utils/guest-list";
import type { Invitations } from "@/features/invitations/utils/invitations";

export const guestCsvHeader = [
	"Name",
	"Phone",
	"Sent",
	"Reminded",
	"Opened",
	"RSVP",
	"Party size",
	"Seat limit",
	"Design",
	"Joined via"
] as const;

const yesNo = (value: boolean) => (value ? "Yes" : "No");

const joinedViaLabels: Record<GuestJoinedVia, string> = {
	host: "Host",
	"event-link": "Event link"
};

/** The guest list as CSV text, with Sent, Reminded and Opened as Yes or No, Party size empty until the guest answers, Joined via as Host or Event link. */
export function guestListCsv(guestExport: GuestExport): string {
	return toCsv([
		[...guestCsvHeader],
		...guestExport.rows.map(row => [
			row.name,
			row.phone,
			yesNo(row.sent),
			yesNo(row.reminded),
			yesNo(row.opened),
			row.rsvp,
			row.partySize === null ? "" : String(row.partySize),
			String(row.seatLimit),
			row.design,
			joinedViaLabels[row.joinedVia]
		])
	]);
}

/** ASCII only, so the header is safe in every browser. Bengali titles fall back to "guest-list". */
export function guestCsvFilename(eventTitle: string): string {
	const slug = eventTitle
		.normalize("NFKD")
		.replace(/[^a-zA-Z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.toLowerCase()
		.slice(0, 60)
		.replace(/-+$/, "");
	return `${slug === "" ? "guest-list" : `${slug}-guests`}.csv`;
}

/**
 * The response for the host's guest list download: the CSV file, or a 401 with
 * no file when nobody is signed in, or a 404 when the host does not own the event.
 */
export async function buildGuestCsvResponse(
	invitations: Pick<Invitations, "exportGuests">,
	hostId: string | null,
	eventId: string
): Promise<Response> {
	if (hostId === null) return new Response(null, { status: 401 });
	const guestExport = await invitations.exportGuests(hostId, eventId);
	if (!guestExport) return new Response(null, { status: 404 });
	return new Response(guestListCsv(guestExport), {
		headers: {
			"Content-Type": "text/csv; charset=utf-8",
			"Content-Disposition": `attachment; filename="${guestCsvFilename(guestExport.eventTitle)}"`,
			"Cache-Control": "no-store"
		}
	});
}
