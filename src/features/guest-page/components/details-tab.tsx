import { cn } from "@/lib/utils";

import { Button, buttonVariants } from "@/components/ui/button";

import {
	outlineButtonClass,
	surfaceButtonClass
} from "@/features/guest-page/utils/guest-page-classes";
import type { GuestPageText } from "@/features/guest-page/utils/guest-page-text";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";

type DetailsTabProps = {
	page: GuestPageContent;
	text: GuestPageText;
};

/** When, where and who: the date and time, the venue with directions, and the inviters. */
export function DetailsTab({ page, text }: DetailsTabProps) {
	const { card } = page;
	const timeLine = [card.timeLabel, card.bengaliDate].filter(Boolean).join(" · ");

	return (
		<dl className="gp-divide flex flex-col">
			<div className="flex flex-col gap-1 py-4">
				<dt className="gp-muted text-sm">{text.when}</dt>
				<dd className="text-lg font-semibold">{card.dateLabel}</dd>
				{timeLine ? <dd className="gp-muted text-sm">{timeLine}</dd> : null}
				{page.calendarUrl ? (
					<dd className="mt-2">
						<a
							href={page.calendarUrl}
							download="invitation.ics"
							className={cn(buttonVariants({ variant: "outline", size: "lg" }), outlineButtonClass)}
						>
							{text.addToCalendar}
						</a>
					</dd>
				) : (
					// The host's preview has no invitation code, so no calendar file.
					<dd className="mt-2 flex flex-col items-start gap-2">
						<Button variant="outline" size="lg" className={outlineButtonClass} disabled>
							{text.addToCalendar}
						</Button>
						<span className="gp-muted text-sm">{text.calendarPreviewOff}</span>
					</dd>
				)}
			</div>

			<div className="flex flex-col gap-1 py-4">
				<dt className="gp-muted text-sm">{text.where}</dt>
				{card.venueName ? <dd className="text-lg font-semibold">{card.venueName}</dd> : null}
				{card.address ? <dd className="leading-relaxed">{card.address}</dd> : null}
				<dd className="mt-2">
					<a
						href={page.mapsUrl}
						target="_blank"
						rel="noreferrer"
						className={cn(buttonVariants({ variant: "outline", size: "lg" }), outlineButtonClass)}
					>
						{text.directions}
					</a>
				</dd>
			</div>

			{card.note ? (
				<div className="flex flex-col gap-1 py-4">
					<dt className="gp-muted text-sm">{text.note}</dt>
					<dd className="leading-relaxed">{card.note}</dd>
				</div>
			) : null}

			{page.inviters.length > 0 ? (
				<div className="flex flex-col gap-3 py-4">
					<dt className="gp-muted text-sm">{text.invitedBy}</dt>
					{page.inviters.map((inviter, index) => (
						<dd
							key={`${index}-${inviter.name}`}
							className="flex items-center justify-between gap-3"
						>
							<span className="flex min-w-0 flex-col">
								<span className="font-semibold">{inviter.name}</span>
								{inviter.relation ? (
									<span className="gp-muted text-sm">{inviter.relation}</span>
								) : null}
								{inviter.phone ? <span className="gp-muted text-sm">{inviter.phone}</span> : null}
							</span>
							{inviter.phoneHref ? (
								<a
									href={inviter.phoneHref}
									aria-label={text.callInviter(inviter.name)}
									className={cn(buttonVariants({ size: "lg" }), surfaceButtonClass)}
								>
									{text.call}
								</a>
							) : null}
						</dd>
					))}
				</div>
			) : null}
		</dl>
	);
}
