import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export type AddedGuests = { added: number; duplicateNames: string[] };

function joinNames(names: string[]): string {
	if (names.length <= 1) return names.join("");
	return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** What the last add or paste did, with a warning for names that now repeat. */
export function AddedGuestsMessage({ added, duplicateNames }: AddedGuests) {
	const count = duplicateNames.length;
	return (
		<div className="flex flex-col gap-3">
			<p role="status" className="text-muted-foreground text-sm">
				{added === 1 ? "Added 1 guest." : `Added ${added} guests.`}
			</p>
			{count > 0 ? (
				<Alert>
					<AlertTitle>
						{count === 1
							? "This name is on the list more than once"
							: "These names are on the list more than once"}
					</AlertTitle>
					<AlertDescription>
						{joinNames(duplicateNames)}. The guests were added anyway. If two entries are the same
						person, remove one; if they are different people, edit a name so you can tell them
						apart.
					</AlertDescription>
				</Alert>
			) : null}
		</div>
	);
}
