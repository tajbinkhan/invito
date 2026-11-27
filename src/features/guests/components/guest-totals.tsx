import type { GuestListTotals } from "@/features/invitations/utils/guest-list";

const plural = (count: number, one: string, other: string) =>
	`${count} ${count === 1 ? one : other}`;

/** Attending (with the people coming), not attending and no answer yet, for food and seating. */
export function GuestTotals({ totals }: { totals: GuestListTotals }) {
	const items = [
		{
			label: "Attending",
			value: `${plural(totals.attending.guests, "guest", "guests")}, ${plural(totals.attending.people, "person", "people")}`
		},
		{ label: "Not attending", value: plural(totals.notAttending, "guest", "guests") },
		{ label: "No answer yet", value: plural(totals.noAnswer, "guest", "guests") }
	];
	return (
		<dl className="grid gap-3 sm:grid-cols-3">
			{items.map(item => (
				<div key={item.label} className="flex flex-col gap-1 rounded-lg border p-4">
					<dt className="text-muted-foreground text-sm">{item.label}</dt>
					<dd className="font-heading text-lg font-semibold">{item.value}</dd>
				</div>
			))}
		</dl>
	);
}
