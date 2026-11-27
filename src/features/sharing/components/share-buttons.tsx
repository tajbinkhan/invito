"use client";

import { Copy01Icon, Tick02Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { cn } from "@/lib/utils";

import { Button, buttonVariants } from "@/components/ui/button";

import type { MarkSentResult } from "@/features/invitations/types/share-action-result";
import { whatsAppShareUrl } from "@/features/sharing/utils/whatsapp";

type ShareButtonsProps = {
	guestName: string;
	/** As the host typed it, "" for none. */
	phone: string;
	/** The guest's share message, with their link in it. */
	message: string;
	link: string;
	/** False while the event is a draft: its links don't work yet. */
	canShare: boolean;
	/** Records that the invitation was sent. Called each time; the server keeps the first. */
	onSent: () => Promise<MarkSentResult>;
};

type CopyState = "idle" | "copied" | "failed";

const copyStatus: Record<CopyState, string> = {
	idle: "",
	copied: "Link copied",
	failed: "Couldn't copy the link. Try again."
};

/** The guest list's WhatsApp and copy link buttons for one guest. */
export function ShareButtons({
	guestName,
	phone,
	message,
	link,
	canShare,
	onSent
}: ShareButtonsProps) {
	const [copyState, setCopyState] = useState<CopyState>("idle");

	// Icon buttons keep the guest list narrow; the label names the guest for
	// screen readers and the title shows on hover.
	const whatsAppLabel = `WhatsApp ${guestName}`;
	const copyLabel = `Copy link for ${guestName}`;
	const whatsAppIcon = <HugeiconsIcon icon={WhatsappIcon} strokeWidth={2} />;

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(link);
		} catch {
			setCopyState("failed");
			return;
		}
		setCopyState("copied");
		setTimeout(() => setCopyState("idle"), 2000);
		void onSent();
	}

	return (
		<div className="flex flex-col items-end gap-1">
			<div className="flex justify-end gap-2">
				{canShare ? (
					<a
						href={whatsAppShareUrl(phone, message)}
						target="_blank"
						rel="noopener noreferrer"
						className={cn(buttonVariants({ variant: "outline", size: "icon-sm" }))}
						aria-label={whatsAppLabel}
						title="Send on WhatsApp"
						onClick={() => void onSent()}
					>
						{whatsAppIcon}
					</a>
				) : (
					<Button variant="outline" size="icon-sm" disabled aria-label={whatsAppLabel}>
						{whatsAppIcon}
					</Button>
				)}
				<Button
					variant="outline"
					size="icon-sm"
					disabled={!canShare}
					aria-label={copyLabel}
					title="Copy link"
					onClick={copyLink}
				>
					<HugeiconsIcon icon={copyState === "copied" ? Tick02Icon : Copy01Icon} strokeWidth={2} />
				</Button>
			</div>
			<span
				role="status"
				className={cn(copyState === "failed" ? "text-destructive text-xs" : "sr-only")}
			>
				{copyStatus[copyState]}
			</span>
		</div>
	);
}
