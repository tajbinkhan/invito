import { cn } from "@/lib/utils";

import type { GuestListTotals } from "@/features/invitations/utils/guest-list";

const plural = (count: number, one: string, other: string) =>
	`${count} ${count === 1 ? one : other}`;

const guestWord = (count: number) => (count === 1 ? "guest" : "guests");

type GuestTotalsProps = {
	totals: GuestListTotals;
	/** Guests whose link the host has not shared or copied yet. */
	notSent: number;
	/** Under No answer yet: when answers stop being taken. */
	rsvpCloses?: string;
};

/**
 * The people coming (for food and seating), then not attending, no answer
 * yet and not sent yet. Not sent turns amber while anyone is waiting for a link.
 */
export function GuestTotals({ totals, notSent, rsvpCloses }: GuestTotalsProps) {
	const { attending } = totals;
	const items = [
		{
			label: "Coming",
			value: attending.people,
			detail:
				attending.guests > 0
					? `${plural(attending.people, "person", "people")} from ${plural(attending.guests, "guest", "guests")}`
					: "No one yet",
			className: "bg-accent border-transparent"
		},
		{ label: "Not coming", value: totals.notAttending, detail: guestWord(totals.notAttending) },
		{
			label: "No answer yet",
			value: totals.noAnswer,
			detail: rsvpCloses ?? guestWord(totals.noAnswer)
		},
		{
			label: "Not sent yet",
			value: notSent,
			detail: notSent > 0 ? "Send their link on WhatsApp" : "Everyone has their link",
			valueClassName: notSent > 0 ? "text-warning" : undefined
		}
	];
	return (
		<dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
			{items.map(item => (
				<div
					key={item.label}
					className={cn("bg-card flex flex-col gap-0.5 rounded-lg border p-4", item.className)}
				>
					<dt className="text-muted-foreground text-small font-semibold">{item.label}</dt>
					<dd className={cn("font-heading text-3xl tabular-nums", item.valueClassName)}>
						{item.value}
					</dd>
					<dd className="text-muted-foreground text-small">{item.detail}</dd>
				</div>
			))}
		</dl>
	);
}
