"use client";

import { Badge } from "@/components/ui/badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from "@/components/ui/table";

import { EditGuestDialog } from "./edit-guest-dialog";
import { RemoveGuestDialog } from "./remove-guest-dialog";
import type { GuestRow } from "@/features/guests/utils/guest-row";
import type { GuestDetailsValues } from "@/features/invitations/schemas/guest-schemas";
import type { GuestActionResult } from "@/features/invitations/types/guest-action-result";
import type { MarkSentResult } from "@/features/invitations/types/share-action-result";
import { ShareButtons } from "@/features/sharing/components/share-buttons";
import { buildShareMessage } from "@/features/sharing/utils/share-message";

/** What the WhatsApp and copy link buttons need. Without it the table has no share buttons. */
export type GuestTableShare = {
	eventTitle: string;
	/** The event's share message template. */
	template: string;
	/** False while the event is a draft. */
	canShare: boolean;
	onSent: (guestId: string) => Promise<MarkSentResult>;
};

type GuestTableProps = {
	guests: GuestRow[];
	defaultSeatLimit: number;
	onSave: (guestId: string, details: GuestDetailsValues) => Promise<GuestActionResult>;
	onRemove: (guestId: string) => Promise<GuestActionResult>;
	share?: GuestTableShare;
};

/** A guest's RSVP and party size, flagged when the party is over their current seat limit. */
function GuestRsvpCell({ guest }: { guest: GuestRow }) {
	if (!guest.rsvp) return <span className="text-muted-foreground">No answer</span>;
	if (!guest.rsvp.attending) return <Badge variant="outline">Not coming</Badge>;
	return (
		<div className="flex flex-wrap items-center gap-2">
			<Badge variant="secondary">Coming, {guest.rsvp.partySize}</Badge>
			{guest.overLimit ? <Badge variant="destructive">Over seat limit</Badge> : null}
		</div>
	);
}

/**
 * The event's guests with their phone number, seat limit, whether their
 * invitation was sent and opened, and their RSVP, with share, edit and remove
 * buttons.
 */
export function GuestTable({ guests, defaultSeatLimit, onSave, onRemove, share }: GuestTableProps) {
	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>Name</TableHead>
					<TableHead>Phone</TableHead>
					<TableHead>Seats</TableHead>
					<TableHead>Sent</TableHead>
					<TableHead>Opened</TableHead>
					<TableHead>RSVP</TableHead>
					<TableHead>
						<span className="sr-only">Actions</span>
					</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{guests.map(guest => (
					<TableRow key={guest.id}>
						<TableCell className="whitespace-normal">
							<div className="flex flex-wrap items-center gap-2">
								<span className="font-medium">{guest.name}</span>
								{guest.hasDuplicateName ? <Badge variant="outline">Same name</Badge> : null}
							</div>
						</TableCell>
						<TableCell className="text-muted-foreground">{guest.phone || "None"}</TableCell>
						<TableCell>
							{guest.seatLimit}
							{guest.seatLimitOverride === null ? (
								<span className="text-muted-foreground"> (default)</span>
							) : null}
						</TableCell>
						<TableCell>
							{guest.sent ? (
								<Badge variant="secondary">Sent</Badge>
							) : (
								<span className="text-muted-foreground">Not sent</span>
							)}
						</TableCell>
						<TableCell>
							{guest.opened ? (
								<Badge variant="secondary">Opened</Badge>
							) : (
								<span className="text-muted-foreground">Not yet</span>
							)}
						</TableCell>
						<TableCell className="whitespace-normal">
							<GuestRsvpCell guest={guest} />
						</TableCell>
						<TableCell>
							<div className="flex flex-col items-end gap-2">
								{share ? (
									<ShareButtons
										guestName={guest.name}
										phone={guest.phone}
										message={buildShareMessage({
											template: share.template,
											guestName: guest.name,
											eventTitle: share.eventTitle,
											link: guest.link
										})}
										link={guest.link}
										canShare={share.canShare}
										onSent={() => share.onSent(guest.id)}
									/>
								) : null}
								<div className="flex justify-end gap-2">
									<EditGuestDialog
										guest={guest}
										defaultSeatLimit={defaultSeatLimit}
										onSave={onSave}
									/>
									<RemoveGuestDialog guest={guest} onRemove={onRemove} />
								</div>
							</div>
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	);
}
