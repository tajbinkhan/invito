"use client";

import { Copy01Icon, Tick02Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useId, useState, useTransition } from "react";

import { cn } from "@/lib/utils";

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
import { Button, buttonVariants } from "@/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { LoadingButton } from "@/components/ui/loading-button";
import { Switch } from "@/components/ui/switch";

import type { EventLinkActionResult } from "@/features/invitations/types/event-link";
import { whatsAppShareUrl } from "@/features/sharing/utils/whatsapp";

type EventLinkCardProps = {
	on: boolean;
	/** The link's full address, or null until the host first turns it on. */
	url: string | null;
	/** False while the event is a draft. The link waits for publishing. */
	published: boolean;
	/** The event link message for WhatsApp, with the link in it. */
	message: string;
	onToggle: (on: boolean) => Promise<EventLinkActionResult>;
	onReset: () => Promise<EventLinkActionResult>;
};

type CopyState = "idle" | "copied" | "failed";

const copyStatus: Record<CopyState, string> = {
	idle: "",
	copied: "Link copied",
	failed: "Couldn't copy the link. Try again."
};

/**
 * The event link panel on the guest list tab (ADR 0008). The host turns the
 * link on or off, copies it, shares it on WhatsApp, or resets it to a new address. The
 * server action refreshes the page, so the props carry the saved state.
 * Sharing the event link marks no guest as sent.
 */
export function EventLinkCard({
	on,
	url,
	published,
	message,
	onToggle,
	onReset
}: EventLinkCardProps) {
	const switchId = useId();
	const [error, setError] = useState<string | null>(null);
	const [toggling, startToggle] = useTransition();
	const [resetting, startReset] = useTransition();
	const [resetOpen, setResetOpen] = useState(false);
	const [copyState, setCopyState] = useState<CopyState>("idle");

	function toggle(next: boolean) {
		setError(null);
		startToggle(async () => {
			const result = await onToggle(next);
			if (!result.ok) setError(result.message);
		});
	}

	function reset() {
		setError(null);
		startReset(async () => {
			const result = await onReset();
			if (result.ok) {
				setResetOpen(false);
			} else {
				setError(result.message);
			}
		});
	}

	async function copyLink() {
		if (!url) return;
		try {
			await navigator.clipboard.writeText(url);
		} catch {
			setCopyState("failed");
			return;
		}
		setCopyState("copied");
		setTimeout(() => setCopyState("idle"), 2000);
	}

	const whatsAppContent = (
		<>
			<HugeiconsIcon icon={WhatsappIcon} strokeWidth={2} data-icon="inline-start" />
			Share on WhatsApp
		</>
	);

	return (
		<Card>
			<CardHeader>
				<CardTitle>
					<Label htmlFor={switchId} className="text-xl font-medium">
						Event link
					</Label>
				</CardTitle>
				<CardDescription>
					One link for the whole event. Anyone who opens it sees the card and the details.
				</CardDescription>
				<CardAction>
					<Switch id={switchId} checked={on} disabled={toggling} onCheckedChange={toggle} />
				</CardAction>
			</CardHeader>
			<CardContent className="flex flex-col gap-3">
				{on && url ? (
					<>
						<div className="flex items-center gap-2">
							<p className="text-small min-w-0 flex-1 font-mono break-all">{url}</p>
							<Button variant="outline" size="sm" aria-label="Copy event link" onClick={copyLink}>
								<HugeiconsIcon
									icon={copyState === "copied" ? Tick02Icon : Copy01Icon}
									strokeWidth={2}
									data-icon="inline-start"
								/>
								Copy
							</Button>
						</div>
						{published ? (
							<a
								href={whatsAppShareUrl("", message)}
								target="_blank"
								rel="noopener noreferrer"
								className={cn(buttonVariants({ size: "sm" }), "self-start")}
								aria-label="Share event link on WhatsApp"
							>
								{whatsAppContent}
							</a>
						) : (
							<Button
								size="sm"
								className="self-start"
								disabled
								aria-label="Share event link on WhatsApp"
								title="Publish the event first. The event link doesn't work while it is a draft."
							>
								{whatsAppContent}
							</Button>
						)}
					</>
				) : (
					<p className="text-muted-foreground text-small">
						The event link is off. Visitors who open it see that it is unavailable.
					</p>
				)}
				{published ? null : (
					<p className="text-muted-foreground text-small">
						This event is a draft. The event link starts working when you publish the event.
					</p>
				)}
				<span
					role="status"
					className={cn(copyState === "failed" ? "text-destructive text-xs" : "sr-only")}
				>
					{copyStatus[copyState]}
				</span>
				{/* While the reset dialog is open, it shows the error itself. */}
				<FieldError errors={error && !resetOpen ? [{ message: error }] : undefined} />
				{url ? (
					<AlertDialog
						open={resetOpen}
						onOpenChange={next => {
							setResetOpen(next);
							if (!next) setError(null);
						}}
					>
						<AlertDialogTrigger
							render={<Button variant="ghost" size="sm" className="self-start" />}
						>
							Reset link
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Reset the event link?</AlertDialogTitle>
								<AlertDialogDescription>
									The event link gets a new address and the old one stops working. Guests who
									already have their own invitation keep it.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<FieldError errors={error ? [{ message: error }] : undefined} />
							<AlertDialogFooter>
								<AlertDialogCancel disabled={resetting}>Keep link</AlertDialogCancel>
								<LoadingButton variant="destructive" loading={resetting} onClick={reset}>
									Reset link
								</LoadingButton>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				) : null}
			</CardContent>
		</Card>
	);
}
