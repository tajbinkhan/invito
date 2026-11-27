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

import type { DeleteEventResult } from "@/features/invitations/types/delete-event-result";

type DeleteEventButtonProps = {
	onDelete: () => Promise<DeleteEventResult>;
};

/** Asks the host to confirm, then deletes the event. The action redirects to the events list. */
export function DeleteEventButton({ onDelete }: DeleteEventButtonProps) {
	const [open, setOpen] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [pending, startTransition] = useTransition();

	function remove() {
		setError(null);
		startTransition(async () => {
			const result = await onDelete();
			if (!result.ok) setError(result.message);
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
			<AlertDialogTrigger render={<Button variant="destructive" />}>Delete event</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Delete this event?</AlertDialogTitle>
					<AlertDialogDescription>
						The event, its guest list and every RSVP are removed for good. Every invitation link
						you sent shows &quot;This invitation is no longer available&quot;. This cannot be
						undone.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<FieldError errors={error ? [{ message: error }] : undefined} />
				<AlertDialogFooter>
					<AlertDialogCancel disabled={pending}>Keep event</AlertDialogCancel>
					<LoadingButton variant="destructive" loading={pending} onClick={remove}>
						Delete event
					</LoadingButton>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
