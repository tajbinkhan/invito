"use client";

import { Delete02Icon, Download01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

import { DeleteEventButton } from "./delete-event-button";
import { deleteEventAction } from "@/features/invitations/actions/event-actions";

type EventActionsMenuProps = {
	eventId: string;
	/** The CSV download shows only once the event has guests. */
	hasGuests: boolean;
};

/** The event page's "…" menu: download the guest list, or delete the event after a confirmation. */
export function EventActionsMenu({ eventId, hasGuests }: EventActionsMenuProps) {
	const [confirmDelete, setConfirmDelete] = useState(false);
	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={<Button variant="outline" size="icon" aria-label="More actions for this event" />}
				>
					<HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={2} />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="min-w-56">
					{hasGuests ? (
						<DropdownMenuItem render={<a href={`/events/${eventId}/guests.csv`} download />}>
							<HugeiconsIcon icon={Download01Icon} strokeWidth={2} />
							Download guest list (CSV)
						</DropdownMenuItem>
					) : null}
					<DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>
						<HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
						Delete event
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			<DeleteEventButton
				open={confirmDelete}
				onOpenChange={setConfirmDelete}
				onDelete={() => deleteEventAction(eventId)}
			/>
		</>
	);
}
