"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { LoadingButton } from "@/components/ui/loading-button";

import { EventLinkJoinForm } from "./event-link-join-form";
import { RsvpForm } from "./rsvp-form";
import type { UseRsvp } from "@/features/guest-page/hooks/use-rsvp";
import { describeDeadline, describeRsvp } from "@/features/guest-page/utils/describe-rsvp";
import {
	accentButtonClass,
	outlineButtonClass,
	textButtonClass
} from "@/features/guest-page/utils/guest-page-classes";
import type { GuestPageText } from "@/features/guest-page/utils/guest-page-text";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";

type RsvpTabProps = {
	page: GuestPageContent;
	text: GuestPageText;
	rsvp: UseRsvp;
};

type Notice = "thanks" | "cancelled" | null;

/**
 * The RSVP tab: the form while the guest has not answered or is changing
 * their answer, their answer with change and cancel buttons once they have,
 * and a closed message after the deadline (or the start, with no deadline).
 * A page with no guest name is the event link's, where the visitor answers with
 * their name in the join form instead.
 */
export function RsvpTab({ page, text, rsvp }: RsvpTabProps) {
	const t = text.rsvp;
	const [changing, setChanging] = useState(false);
	const [notice, setNotice] = useState<Notice>(null);
	const [cancelling, setCancelling] = useState(false);
	const [cancelError, setCancelError] = useState("");
	const [confirmingCancel, setConfirmingCancel] = useState(false);

	if (rsvp.closed) {
		return (
			<div className="flex flex-col gap-3 py-4">
				<p className="text-lg font-semibold">{t.closed}</p>
				{rsvp.rsvp ? (
					<p>
						<span className="gp-muted">{t.yourAnswer}: </span>
						{describeRsvp(rsvp.rsvp, t, page.language)}
					</p>
				) : null}
				<p className="gp-muted text-sm">{rsvp.rsvp ? t.closedHelp : t.closedNoAnswer}</p>
			</div>
		);
	}

	if (page.guestName === null) {
		return (
			<div className="flex flex-col gap-4 py-4">
				{page.rsvpDeadline ? (
					<p className="gp-muted text-sm">
						{describeDeadline(page.rsvpDeadline, page.timeZone, t, page.language)}
					</p>
				) : null}
				<EventLinkJoinForm
					text={t}
					language={page.language}
					seatLimit={rsvp.seatLimit}
					canSend={rsvp.canJoin}
					onSubmit={rsvp.join}
				/>
			</div>
		);
	}

	async function cancel() {
		setCancelling(true);
		setCancelError("");
		try {
			const result = await rsvp.cancel();
			if (result.status === "saved") {
				setNotice("cancelled");
				setChanging(false);
				setConfirmingCancel(false);
			} else if (result.status === "unavailable") {
				setCancelError(t.unavailable);
			} else if (result.status !== "closed") {
				setCancelError(t.failed);
			}
		} catch {
			setCancelError(t.failed);
		} finally {
			setCancelling(false);
		}
	}

	if (rsvp.rsvp && !changing) {
		return (
			<div className="flex flex-col gap-4 py-4">
				{notice === "thanks" ? (
					<p role="status" className="text-lg font-semibold">
						{t.thanks}
					</p>
				) : null}
				<div className="flex flex-col gap-1">
					<p className="gp-muted text-sm">{t.yourAnswer}</p>
					<p className="text-lg font-semibold">{describeRsvp(rsvp.rsvp, t, page.language)}</p>
				</div>
				{confirmingCancel ? (
					<div role="group" aria-labelledby="rsvp-confirm-cancel" className="flex flex-col gap-3">
						<p id="rsvp-confirm-cancel" className="font-semibold">
							{t.confirmCancel}
						</p>
						<div className="flex flex-wrap gap-3">
							<Button
								size="lg"
								variant="outline"
								className={outlineButtonClass}
								disabled={cancelling}
								onClick={() => setConfirmingCancel(false)}
							>
								{t.confirmCancelNo}
							</Button>
							<LoadingButton
								size="lg"
								className={accentButtonClass}
								disabled={!rsvp.canSend}
								loading={cancelling}
								onClick={cancel}
							>
								{t.confirmCancelYes}
							</LoadingButton>
						</div>
					</div>
				) : (
					<div className="flex flex-wrap gap-3">
						<Button
							size="lg"
							variant="outline"
							className={outlineButtonClass}
							disabled={!rsvp.canSend}
							onClick={() => {
								setNotice(null);
								setChanging(true);
							}}
						>
							{t.change}
						</Button>
						{/* Quieter than Change: cancelling is the rarer, more final choice. */}
						<Button
							size="lg"
							variant="link"
							className={textButtonClass}
							disabled={!rsvp.canSend}
							onClick={() => {
								setNotice(null);
								setCancelError("");
								setConfirmingCancel(true);
							}}
						>
							{t.cancel}
						</Button>
					</div>
				)}
				{cancelError ? <FieldError>{cancelError}</FieldError> : null}
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-4 py-4">
			{notice === "cancelled" ? (
				<p role="status" className="font-semibold">
					{t.cancelled}
				</p>
			) : null}
			{page.rsvpDeadline ? (
				<p className="gp-muted text-sm">
					{describeDeadline(page.rsvpDeadline, page.timeZone, t, page.language)}
				</p>
			) : null}
			<RsvpForm
				text={t}
				language={page.language}
				seatLimit={rsvp.seatLimit}
				initial={changing ? rsvp.rsvp : null}
				canSend={rsvp.canSend}
				onSubmit={async answer => {
					const result = await rsvp.submit(answer);
					if (result.status === "saved") {
						setNotice("thanks");
						setChanging(false);
					}
					return result;
				}}
			/>
		</div>
	);
}
