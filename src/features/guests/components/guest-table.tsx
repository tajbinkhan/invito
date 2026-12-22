"use client";

import {
	Delete02Icon,
	MoreHorizontalIcon,
	PencilEdit02Icon,
	Tick02Icon
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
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
import { designs } from "@/features/designs/components/designs";
import type { DesignId } from "@/features/designs/schemas/design-id";
import type { GuestRow } from "@/features/guests/utils/guest-row";
import type { GuestDetailsValues } from "@/features/invitations/schemas/guest-schemas";
import type { GuestActionResult } from "@/features/invitations/types/guest-action-result";
import type {
	MarkRemindedResult,
	MarkSentResult
} from "@/features/invitations/types/share-action-result";
import { ShareButtons } from "@/features/sharing/components/share-buttons";
import { buildShareMessage } from "@/features/sharing/utils/share-message";
import { isReminder } from "@/features/sharing/utils/share-step";

/** What the WhatsApp and copy link buttons need. Without it the table has no share buttons. */
export type GuestTableShare = {
	eventTitle: string;
	/** The event's share message template. */
	template: string;
	/** The event's reminder template. */
	reminderTemplate: string;
	/** False while the event is a draft. */
	canShare: boolean;
	onSent: (guestId: string) => Promise<MarkSentResult>;
	onReminded: (guestId: string) => Promise<MarkRemindedResult>;
};

type GuestTableProps = {
	guests: GuestRow[];
	defaultSeatLimit: number;
	/** The event's design, which every guest without their own design sees. */
	eventDesignId: DesignId;
	onSave: (guestId: string, details: GuestDetailsValues) => Promise<GuestActionResult>;
	onRemove: (guestId: string) => Promise<GuestActionResult>;
	share?: GuestTableShare;
};

// Below md the table reads as one card per guest: rows become bordered
// blocks and the header row is kept for screen readers only.
const rowClass =
	"max-md:bg-card max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-2 max-md:gap-y-3 max-md:rounded-2xl max-md:border max-md:p-4 max-md:last:border";
const cellClass = "max-md:p-0 max-md:whitespace-normal";

/** The guest's name for button labels, with their phone when another guest has the same name. */
function labelName(guest: GuestRow): string {
	if (!guest.hasDuplicateName) return guest.name;
	return `${guest.name} (${guest.phone || "no phone"})`;
}

/** Opened, sent but not opened, or not sent yet. */
function InvitationStatus({ guest }: { guest: GuestRow }) {
	if (guest.opened) {
		return (
			<Badge variant="success" dot>
				Opened
			</Badge>
		);
	}
	if (guest.sent) {
		return (
			<Badge variant="info" dot>
				Sent, not opened
			</Badge>
		);
	}
	return (
		<Badge variant="warning" dot>
			Not sent
		</Badge>
	);
}

/**
 * A guest's RSVP and party size, flagged when the party is over their current
 * seat limit. A guest who has not answered shows when they were last reminded.
 */
function RsvpStatus({ guest }: { guest: GuestRow }) {
	if (!guest.rsvp) {
		return (
			<span className="flex flex-wrap items-center gap-x-2 gap-y-1">
				<Badge variant="waiting">No answer</Badge>
				{guest.reminded ? (
					<span className="text-muted-foreground text-small">Reminded {guest.reminded}</span>
				) : null}
			</span>
		);
	}
	if (!guest.rsvp.attending) return <Badge variant="secondary">Not coming</Badge>;
	return (
		<span className="flex flex-wrap items-center gap-1">
			<Badge variant="success">
				<HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />
				Coming, {guest.rsvp.partySize}
			</Badge>
			{guest.overLimit ? (
				<Badge variant="destructive" dot>
					Over seat limit
				</Badge>
			) : null}
		</span>
	);
}

function Seats({ guest }: { guest: GuestRow }) {
	return (
		<span className="tabular-nums">
			{guest.seatLimit}
			<span className="max-md:hidden">
				{guest.seatLimitOverride === null ? (
					<span className="text-muted-foreground text-small"> (default)</span>
				) : null}
			</span>
			<span className="text-muted-foreground md:hidden">
				{" "}
				{guest.seatLimit === 1 ? "seat" : "seats"}
				{guest.seatLimitOverride === null ? " (default)" : ""}
			</span>
		</span>
	);
}

/** WhatsApp, Resend or Remind, copy link, and a "…" menu with Edit and Remove. */
function GuestActions({
	guest,
	defaultSeatLimit,
	eventDesignId,
	onSave,
	onRemove,
	share
}: { guest: GuestRow } & Omit<GuestTableProps, "guests">) {
	const [editing, setEditing] = useState(false);
	const [removing, setRemoving] = useState(false);
	return (
		<div className="flex items-center justify-end gap-1.5 max-md:justify-start">
			{share ? (
				<ShareButtons
					guestName={labelName(guest)}
					phone={guest.phone}
					message={buildShareMessage({
						template: isReminder(guest.shareStep) ? share.reminderTemplate : share.template,
						guestName: guest.name,
						eventTitle: share.eventTitle,
						link: guest.link
					})}
					link={guest.link}
					canShare={share.canShare}
					step={guest.shareStep}
					onSent={() => share.onSent(guest.id)}
					onReminded={() => share.onReminded(guest.id)}
				/>
			) : null}
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button variant="ghost" size="icon-sm" aria-label={`More for ${labelName(guest)}`} />
					}
				>
					<HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={2} />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="min-w-48">
					<DropdownMenuItem onClick={() => setEditing(true)}>
						<HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} />
						Edit guest
					</DropdownMenuItem>
					<DropdownMenuItem variant="destructive" onClick={() => setRemoving(true)}>
						<HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
						Remove guest
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			<EditGuestDialog
				guest={guest}
				defaultSeatLimit={defaultSeatLimit}
				eventDesignId={eventDesignId}
				onSave={onSave}
				open={editing}
				onOpenChange={setEditing}
			/>
			<RemoveGuestDialog
				guest={guest}
				onRemove={onRemove}
				open={removing}
				onOpenChange={setRemoving}
			/>
		</div>
	);
}

/**
 * The event's guests with their phone number, seat limit, whether their
 * invitation was sent and opened, and their RSVP, with share, edit and remove.
 */
export function GuestTable({ guests, ...rest }: GuestTableProps) {
	return (
		<div className="md:bg-card md:overflow-hidden md:rounded-2xl md:border">
			<Table className="max-md:block">
				<TableHeader className="max-md:sr-only">
					<TableRow>
						<TableHead>Guest</TableHead>
						<TableHead>Seats</TableHead>
						<TableHead>Invitation</TableHead>
						<TableHead>RSVP</TableHead>
						<TableHead>
							<span className="sr-only">Actions</span>
						</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody className="max-md:grid max-md:gap-3">
					{guests.map(guest => (
						<TableRow key={guest.id} className={rowClass}>
							<TableCell className={`${cellClass} whitespace-normal max-md:basis-full`}>
								<div className="flex flex-col gap-0.5">
									<span className="flex flex-wrap items-center gap-2">
										<span className="font-semibold">{guest.name}</span>
										{guest.hasDuplicateName ? <Badge variant="secondary">Same name</Badge> : null}
										{guest.joinedVia === "event-link" ? (
											<Badge variant="outline">Joined via event link</Badge>
										) : null}
										{guest.designId ? (
											<Badge variant="outline">{designs[guest.designId].name} design</Badge>
										) : null}
									</span>
									<span className="text-muted-foreground text-small tabular-nums">
										{guest.phone || "No phone number"}
									</span>
								</div>
							</TableCell>
							<TableCell className={`${cellClass} max-md:order-1`}>
								<Seats guest={guest} />
							</TableCell>
							<TableCell className={cellClass}>
								<InvitationStatus guest={guest} />
							</TableCell>
							<TableCell className={`${cellClass} whitespace-normal`}>
								<RsvpStatus guest={guest} />
							</TableCell>
							<TableCell className={`${cellClass} max-md:order-2 max-md:basis-full`}>
								<GuestActions guest={guest} {...rest} />
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
