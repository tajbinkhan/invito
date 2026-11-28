"use client";

import { Search01Icon, UserAdd01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AddGuestForm } from "./add-guest-form";
import { GuestTable, type GuestTableShare } from "./guest-table";
import { PasteGuestsForm } from "./paste-guests-form";
import {
	type GuestFilter,
	countGuestsByFilter,
	filterGuests,
	guestFilterLabels,
	guestFilters
} from "@/features/guests/utils/filter-guests";
import type { GuestRow } from "@/features/guests/utils/guest-row";
import {
	addGuestAction,
	addPastedGuestsAction,
	removeGuestAction,
	updateGuestAction
} from "@/features/invitations/actions/guest-actions";
import { markSentAction } from "@/features/invitations/actions/share-actions";

type GuestListEditorProps = {
	eventId: string;
	defaultSeatLimit: number;
	guests: GuestRow[];
	/** The share buttons' message and whether the event's links work yet. */
	share: Omit<GuestTableShare, "onSent">;
};

/** Search and filter chips over the guest list, with the count on each chip. */
function GuestListToolbar({
	guests,
	filter,
	query,
	onFilterChange,
	onQueryChange
}: {
	guests: GuestRow[];
	filter: GuestFilter;
	query: string;
	onFilterChange: (filter: GuestFilter) => void;
	onQueryChange: (query: string) => void;
}) {
	const counts = countGuestsByFilter(guests);
	// "Over seat limit" only shows when it applies, so the row stays short.
	const shown = guestFilters.filter(f => f !== "over-limit" || counts[f] > 0 || filter === f);
	return (
		<div className="flex flex-col gap-3">
			<div className="relative">
				<Label htmlFor="guest-search" className="sr-only">
					Search guests
				</Label>
				<HugeiconsIcon
					icon={Search01Icon}
					strokeWidth={2}
					className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
				/>
				<Input
					id="guest-search"
					type="search"
					value={query}
					onChange={event => onQueryChange(event.target.value)}
					placeholder="Search by name or phone"
					className="border-control bg-card dark:bg-card ps-9"
				/>
			</div>
			<div role="group" aria-label="Show guests" className="-m-1 flex gap-2 overflow-x-auto p-1">
				{shown.map(f => (
					<Button
						key={f}
						type="button"
						size="sm"
						variant="outline"
						aria-pressed={filter === f}
						onClick={() => onFilterChange(f)}
						className="border-control aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground aria-pressed:hover:text-background shrink-0"
					>
						{guestFilterLabels[f]}
						<span className="tabular-nums opacity-75">{counts[f]}</span>
					</Button>
				))}
			</div>
		</div>
	);
}

/** Add one guest or paste a list, and find, share, edit or remove the guests already added. */
export function GuestListEditor({
	eventId,
	defaultSeatLimit,
	guests,
	share
}: GuestListEditorProps) {
	const [filter, setFilter] = useState<GuestFilter>("all");
	const [query, setQuery] = useState("");
	const shown = filterGuests(guests, filter, query);

	return (
		<div className="grid gap-8 lg:grid-cols-5">
			<Card className="lg:col-span-2 lg:self-start">
				<CardContent>
					<Tabs defaultValue="one">
						<TabsList>
							<TabsTrigger value="one">Add a guest</TabsTrigger>
							<TabsTrigger value="paste">Paste a list</TabsTrigger>
						</TabsList>
						<TabsContent value="one" className="pt-4">
							<AddGuestForm onAdd={guest => addGuestAction(eventId, guest)} />
						</TabsContent>
						<TabsContent value="paste" className="pt-4">
							<PasteGuestsForm
								existingNames={guests.map(guest => guest.name)}
								onAdd={pasted => addPastedGuestsAction(eventId, pasted)}
							/>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>

			<div className="flex min-w-0 flex-col gap-4 lg:col-span-3">
				{guests.length === 0 ? (
					<Empty className="border-control bg-card border border-dashed">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<HugeiconsIcon icon={UserAdd01Icon} strokeWidth={2} />
							</EmptyMedia>
							<EmptyTitle>No guests yet</EmptyTitle>
							<EmptyDescription>
								Add guests one at a time, or paste a list with one guest per line. Each guest gets
								their own invitation link.
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					<>
						<GuestListToolbar
							guests={guests}
							filter={filter}
							query={query}
							onFilterChange={setFilter}
							onQueryChange={setQuery}
						/>
						<p className="sr-only" aria-live="polite">
							{shown.length === 1 ? "1 guest shown" : `${shown.length} guests shown`}
						</p>
						{shown.length === 0 ? (
							<Empty className="bg-card border">
								<EmptyHeader>
									<EmptyTitle>No guests match</EmptyTitle>
									<EmptyDescription>
										Try another name or phone number, or show all guests.
									</EmptyDescription>
								</EmptyHeader>
								<EmptyContent>
									<Button
										type="button"
										variant="outline"
										onClick={() => {
											setFilter("all");
											setQuery("");
										}}
									>
										Show all guests
									</Button>
								</EmptyContent>
							</Empty>
						) : (
							<GuestTable
								guests={shown}
								defaultSeatLimit={defaultSeatLimit}
								onSave={updateGuestAction}
								onRemove={removeGuestAction}
								share={{ ...share, onSent: markSentAction }}
							/>
						)}
					</>
				)}
			</div>
		</div>
	);
}
