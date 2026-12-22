"use client";

import { Copy01Icon, Tick02Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { cn } from "@/lib/utils";

import { Button, buttonVariants } from "@/components/ui/button";

import type {
	MarkRemindedResult,
	MarkSentResult
} from "@/features/invitations/types/share-action-result";
import { type ShareStep, isReminder } from "@/features/sharing/utils/share-step";
import { whatsAppShareUrl } from "@/features/sharing/utils/whatsapp";

type ShareButtonsProps = {
	guestName: string;
	/** As the host typed it, "" for none. */
	phone: string;
	/** The guest's share message or reminder, whichever the step sends, with their link in it. */
	message: string;
	link: string;
	/** False while the event is a draft: its links don't work yet. */
	canShare: boolean;
	/** Records that the invitation was sent. Called each time; the server keeps the first. */
	onSent: () => Promise<MarkSentResult>;
	/** Records that a reminder was sent. Called each time; the server keeps the latest. */
	onReminded: () => Promise<MarkRemindedResult>;
	/** What the WhatsApp button does next for this guest. */
	step: ShareStep;
};

// Sending again steps back from the primary colour, so the guests who still
// need an invitation or a first reminder stand out.
const whatsAppButtons: Record<ShareStep, { text: string; variant: "default" | "outline" }> = {
	invite: { text: "WhatsApp", variant: "default" },
	resend: { text: "Resend", variant: "outline" },
	remind: { text: "Remind", variant: "default" },
	"remind-again": { text: "Remind again", variant: "outline" }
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
	onSent,
	onReminded,
	step
}: ShareButtonsProps) {
	const [copyState, setCopyState] = useState<CopyState>("idle");

	// The visible words are short; the labels name the guest for screen readers.
	const reminding = isReminder(step);
	const { text, variant: whatsAppVariant } = whatsAppButtons[step];
	const whatsAppLabel = reminding ? `${text} on WhatsApp: ${guestName}` : `WhatsApp ${guestName}`;
	const copyLabel = `Copy link for ${guestName}`;
	const whatsAppContent = (
		<>
			<HugeiconsIcon icon={WhatsappIcon} strokeWidth={2} data-icon="inline-start" />
			{text}
		</>
	);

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
		<div className="flex flex-col items-end gap-1 max-md:items-start">
			<div className="flex items-center gap-1.5">
				{canShare ? (
					<a
						href={whatsAppShareUrl(phone, message)}
						target="_blank"
						rel="noopener noreferrer"
						className={cn(buttonVariants({ variant: whatsAppVariant, size: "sm" }))}
						aria-label={whatsAppLabel}
						title={reminding ? "Send a reminder on WhatsApp" : "Send on WhatsApp"}
						onClick={() => void (reminding ? onReminded() : onSent())}
					>
						{whatsAppContent}
					</a>
				) : (
					<Button
						variant={whatsAppVariant}
						size="sm"
						disabled
						aria-label={whatsAppLabel}
						title="Publish the event first. Links don't work while it is a draft."
					>
						{whatsAppContent}
					</Button>
				)}
				<Button
					variant="ghost"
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
