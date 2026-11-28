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

// Status badges share one shape; the colour says the state and the words repeat it.
const sentBadge = "bg-info-soft text-info";
const openedBadge = "bg-success-soft text-success";
const waitingBadge = "border-control text-muted-foreground border-dashed bg-transparent";

// Below md the table reads as one card per guest: rows become bordered
// blocks and the header row is kept for screen readers only.
const tableClass = "max-md:block";
const headerClass = "max-md:sr-only";
const bodyClass = "max-md:grid max-md:gap-3";
const rowClass =
	"max-md:bg-card max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:gap-y-2 max-md:rounded-2xl max-md:border max-md:p-4 max-md:last:border";
const cellClass = "max-md:p-0 max-md:whitespace-normal";
// Phone and seats need their own label once the column header is gone.
const labelledCellClass = `${cellClass} max-md:before:text-muted-foreground max-md:before:me-1 max-md:before:content-[attr(data-label)]`;

/** A guest's RSVP and party size, flagged when the party is over their current seat limit. */
function GuestRsvpCell({ guest }: { guest: GuestRow }) {
	if (!guest.rsvp) {
		return (
			<Badge variant="outline" className={waitingBadge}>
				No answer
			</Badge>
		);
	}
	if (!guest.rsvp.attending) return <Badge variant="secondary">Not coming</Badge>;
	return (
		<div className="flex flex-wrap items-center gap-2">
			<Badge variant="secondary" className={openedBadge}>
				Coming, {guest.rsvp.partySize}
			</Badge>
			{guest.overLimit ? <Badge variant="destructive">Over seat limit</Badge> : null}
		</div>
	);
}

/** The guest's name for button labels, with their phone when another guest has the same name. */
function labelName(guest: GuestRow): string {
	if (!guest.hasDuplicateName) return guest.name;
	return `${guest.name} (${guest.phone || "no phone"})`;
}

/**
 * The event's guests with their phone number, seat limit, whether their
 * invitation was sent and opened, and their RSVP, with share, edit and remove
 * buttons.
 */
export function GuestTable({ guests, defaultSeatLimit, onSave, onRemove, share }: GuestTableProps) {
	return (
		<Table className={tableClass}>
			<TableHeader className={headerClass}>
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
			<TableBody className={bodyClass}>
				{guests.map(guest => (
					<TableRow key={guest.id} className={rowClass}>
						<TableCell className={`${cellClass} whitespace-normal max-md:col-span-2`}>
							<div className="flex flex-wrap items-center gap-2">
								<span className="font-semibold">{guest.name}</span>
								{guest.hasDuplicateName ? <Badge variant="outline">Same name</Badge> : null}
							</div>
						</TableCell>
						<TableCell
							data-label="Phone"
							className={`${labelledCellClass} text-muted-foreground tabular-nums`}
						>
							{guest.phone || "None"}
						</TableCell>
						<TableCell data-label="Seats" className={`${labelledCellClass} tabular-nums`}>
							{guest.seatLimit}
							{guest.seatLimitOverride === null ? (
								<span className="text-muted-foreground"> (default)</span>
							) : null}
						</TableCell>
						<TableCell className={cellClass}>
							{guest.sent ? (
								<Badge variant="secondary" className={sentBadge}>
									Sent
								</Badge>
							) : (
								<Badge variant="outline" className="border-warning/40 bg-warning-soft text-warning">
									Not sent
								</Badge>
							)}
						</TableCell>
						<TableCell className={cellClass}>
							{guest.opened ? (
								<Badge variant="secondary" className={openedBadge}>
									Opened
								</Badge>
							) : (
								<span className="text-muted-foreground">Not yet</span>
							)}
						</TableCell>
						<TableCell className={`${cellClass} whitespace-normal max-md:col-span-2`}>
							<GuestRsvpCell guest={guest} />
						</TableCell>
						<TableCell className={`${cellClass} max-md:col-span-2`}>
							<div className="flex flex-wrap items-center justify-end gap-2 max-md:justify-start">
								{share ? (
									<ShareButtons
										guestName={labelName(guest)}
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
								<EditGuestDialog
									guest={guest}
									defaultSeatLimit={defaultSeatLimit}
									onSave={onSave}
								/>
								<RemoveGuestDialog guest={guest} onRemove={onRemove} />
							</div>
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	);
}
