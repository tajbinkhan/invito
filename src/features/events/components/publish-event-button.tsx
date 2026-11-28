"use client";

import { SentIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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

import type { PublishEventResult } from "@/features/invitations/types/publish-event-result";

type PublishEventButtonProps = {
	onPublish: () => Promise<PublishEventResult>;
};

/** Asks the host to confirm, then publishes the draft so its invitation links work. */
export function PublishEventButton({ onPublish }: PublishEventButtonProps) {
	const [open, setOpen] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [pending, startTransition] = useTransition();

	function publish() {
		setError(null);
		startTransition(async () => {
			const result = await onPublish();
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
			<AlertDialogTrigger render={<Button size="lg" />}>
				<HugeiconsIcon icon={SentIcon} strokeWidth={2} data-icon="inline-start" />
				Publish
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Publish this event?</AlertDialogTitle>
					<AlertDialogDescription>
						Your guests&apos; invitation links start working. Changes you save after publishing show
						to guests straight away.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<FieldError errors={error ? [{ message: error }] : undefined} />
				<AlertDialogFooter>
					<AlertDialogCancel disabled={pending}>Not yet</AlertDialogCancel>
					<LoadingButton loading={pending} onClick={publish}>
						Publish event
					</LoadingButton>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
