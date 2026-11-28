"use client";

import { useState, useTransition } from "react";

import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import type { GuestRow } from "@/features/guests/utils/guest-row";
import type { GuestActionResult } from "@/features/invitations/types/guest-action-result";

type RemoveGuestDialogProps = {
	guest: GuestRow;
	onRemove: (guestId: string) => Promise<GuestActionResult>;
	/** Opens the confirmation from elsewhere, such as a menu item. When set, no Remove button is drawn. */
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

/** Asks the host to confirm, then removes the guest and their invitation. */
export function RemoveGuestDialog({
	guest,
	onRemove,
	open: openProp,
	onOpenChange
}: RemoveGuestDialogProps) {
	const [openState, setOpenState] = useState(false);
	const controlled = openProp !== undefined;
	const open = controlled ? openProp : openState;
	function setOpen(next: boolean) {
		if (!controlled) setOpenState(next);
		onOpenChange?.(next);
	}
	const [error, setError] = useState<string | null>(null);
	const [pending, startTransition] = useTransition();

	function remove() {
		setError(null);
		startTransition(async () => {
			const result = await onRemove(guest.id);
			if (result.ok) {
				setOpen(false);
			} else {
				setError(result.message);
			}
		});
	}

	return (
		<AlertDialog
			open={open}
			onOpenChange={next => {
				setOpen(next);
				if (!next) setError(null);
			}}
		>
			{controlled ? null : (
				<AlertDialogTrigger
					render={<Button variant="ghost" size="sm" aria-label={`Remove ${guest.name}`} />}
				>
					Remove
				</AlertDialogTrigger>
			)}
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Remove {guest.name}?</AlertDialogTitle>
					<AlertDialogDescription>
						Their invitation link stops working and any answer they gave is deleted. This can&apos;t
						be undone.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<FieldError errors={error ? [{ message: error }] : undefined} />
				<AlertDialogFooter>
					<AlertDialogCancel disabled={pending}>Keep guest</AlertDialogCancel>
					<LoadingButton variant="destructive" loading={pending} onClick={remove}>
						Remove guest
					</LoadingButton>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
