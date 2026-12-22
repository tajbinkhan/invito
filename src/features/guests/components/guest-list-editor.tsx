"use client";

import {
	Add01Icon,
	Alert02Icon,
	Download01Icon,
	Search01Icon,
	UserAdd01Icon
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useOptimistic, useState, useTransition } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle
} from "@/components/ui/dialog";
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
import type { DesignId } from "@/features/designs/schemas/design-id";
import { type GuestChange, applyGuestChange } from "@/features/guests/utils/apply-guest-change";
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
import { markRemindedAction, markSentAction } from "@/features/invitations/actions/share-actions";
import type { GuestDetailsValues } from "@/features/invitations/schemas/guest-schemas";
import type { GuestActionResult } from "@/features/invitations/types/guest-action-result";
import { useUnsavedChanges } from "@/features/unsaved-changes/hooks/use-unsaved-changes";

type GuestListEditorProps = {
	eventId: string;
	defaultSeatLimit: number;
	/** The event's design, which every guest without their own design sees. */
	eventDesignId: DesignId;
	guests: GuestRow[];
	/** The share buttons' messages and whether the event's links work yet. */
	share: Omit<GuestTableShare, "onSent" | "onReminded">;
};

/**
 * Add one guest or paste a list, in a dialog. Adding one guest closes it;
 * pasting keeps it open with what was added. Closing it with a pasted list
 * that was not added asks first, as the list would be lost.
 */
function AddGuestsDialog({
	eventId,
	eventDesignId,
	existingNames,
	open,
	onOpenChange
}: {
	eventId: string;
	eventDesignId: DesignId;
	existingNames: string[];
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { isUnsaved } = useUnsavedChanges();
	const [confirmingClose, setConfirmingClose] = useState(false);

	function requestOpenChange(next: boolean) {
		if (!next && isUnsaved("paste") && !confirmingClose) {
			setConfirmingClose(true);
			return;
		}
		setConfirmingClose(false);
		onOpenChange(next);
	}

	return (
		<Dialog open={open} onOpenChange={requestOpenChange}>
			<DialogContent className="sm:max-w-xl">
				<DialogHeader>
					<DialogTitle>Add guests</DialogTitle>
					<DialogDescription>Each guest gets their own invitation link.</DialogDescription>
				</DialogHeader>
				<Tabs defaultValue="one">
					<TabsList variant="line" className="w-full justify-start">
						<TabsTrigger value="one">Add one guest</TabsTrigger>
						<TabsTrigger value="paste">Paste a list</TabsTrigger>
					</TabsList>
					<TabsContent value="one" className="pt-4">
						<AddGuestForm
							eventDesignId={eventDesignId}
							onAdd={guest => addGuestAction(eventId, guest)}
							onAdded={() => requestOpenChange(false)}
						/>
					</TabsContent>
					<TabsContent value="paste" className="pt-4">
						<PasteGuestsForm
							eventDesignId={eventDesignId}
							existingNames={existingNames}
							onAdd={pasted => addPastedGuestsAction(eventId, pasted)}
						/>
					</TabsContent>
				</Tabs>
				{confirmingClose ? (
					<Alert variant="warning" role="alertdialog" aria-labelledby="discard-paste-title">
						<HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
						<AlertTitle id="discard-paste-title">Throw away this list?</AlertTitle>
						<AlertDescription className="flex flex-col gap-3">
							The guests you pasted haven&apos;t been added yet.
							<span className="flex flex-wrap gap-2">
								<Button size="sm" variant="outline" onClick={() => setConfirmingClose(false)}>
									Keep the list
								</Button>
								<Button
									size="sm"
									variant="destructive"
									onClick={() => {
										setConfirmingClose(false);
										onOpenChange(false);
									}}
								>
									Throw it away
								</Button>
							</span>
						</AlertDescription>
					</Alert>
				) : (
					<div className="flex justify-end">
						<Button variant="ghost" onClick={() => requestOpenChange(false)}>
							Done
						</Button>
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}

/** Search and filter chips over the guest list, with the count on each chip. */
function GuestListToolbar({
	eventId,
	guests,
	filter,
	query,
	onFilterChange,
	onQueryChange,
	onAddGuests
}: {
	eventId: string;
	guests: GuestRow[];
	filter: GuestFilter;
	query: string;
	onFilterChange: (filter: GuestFilter) => void;
	onQueryChange: (query: string) => void;
	onAddGuests: () => void;
}) {
	const counts = countGuestsByFilter(guests);
	// "Over seat limit" only shows when it applies, so the row stays short.
	const shown = guestFilters.filter(f => f !== "over-limit" || counts[f] > 0 || filter === f);
	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center gap-3">
				<div className="relative min-w-0 flex-[1_1_15rem]">
					<Label htmlFor="guest-search" className="sr-only">
						Search guests
					</Label>
					<HugeiconsIcon
						icon={Search01Icon}
						strokeWidth={2}
						className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4.5 -translate-y-1/2"
					/>
					<Input
						id="guest-search"
						type="search"
						value={query}
						onChange={event => onQueryChange(event.target.value)}
						placeholder="Search by name or phone"
						className="rounded-full ps-9.5"
					/>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button
						variant="outline"
						nativeButton={false}
						render={<a href={`/events/${eventId}/guests.csv`} download />}
					>
						<HugeiconsIcon icon={Download01Icon} strokeWidth={2} data-icon="inline-start" />
						Download CSV
					</Button>
					<Button onClick={onAddGuests}>
						<HugeiconsIcon icon={Add01Icon} strokeWidth={2} data-icon="inline-start" />
						Add guests
					</Button>
				</div>
			</div>
			<div
				role="group"
				aria-label="Show guests"
				className="-m-1 flex [scrollbar-width:none] gap-1.5 overflow-x-auto p-1 max-sm:mask-r-from-88% [&::-webkit-scrollbar]:hidden"
			>
				{shown.map(f => (
					<Button
						key={f}
						type="button"
						variant="outline"
						aria-pressed={filter === f}
						onClick={() => onFilterChange(f)}
						className="aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:border-foreground aria-pressed:hover:bg-foreground text-small h-9 shrink-0 px-3"
					>
						{guestFilterLabels[f]}
						<span className="tabular-nums opacity-75">{counts[f]}</span>
					</Button>
				))}
			</div>
		</div>
	);
}

/** Find, share, edit or remove the event's guests, and add more through a dialog. */
export function GuestListEditor({
	eventId,
	defaultSeatLimit,
	eventDesignId,
	guests,
	share
}: GuestListEditorProps) {
	const [filter, setFilter] = useState<GuestFilter>("all");
	const [query, setQuery] = useState("");
	const [adding, setAdding] = useState(false);
	// Edits and removals show at once. The list the server sends after the
	// action replaces them, and a failed action puts the guest back as it was.
	const [listed, showChange] = useOptimistic(guests, applyGuestChange);
	const [, startTransition] = useTransition();
	const [failure, setFailure] = useState<string | null>(null);
	const shown = filterGuests(listed, filter, query);

	/**
	 * Shows the change, then saves it in the background. Resolves straight away
	 * so the edit or remove dialog closes; a failure shows above the list.
	 */
	function changeGuest(
		change: GuestChange,
		save: () => Promise<GuestActionResult>
	): Promise<GuestActionResult> {
		setFailure(null);
		startTransition(async () => {
			showChange(change);
			const result = await save();
			if (!result.ok) setFailure(result.message);
		});
		return Promise.resolve({ ok: true });
	}

	function saveGuest(guestId: string, details: GuestDetailsValues) {
		return changeGuest({ type: "update", guestId, details, defaultSeatLimit }, () =>
			updateGuestAction(guestId, details)
		);
	}

	function removeGuest(guestId: string) {
		return changeGuest({ type: "remove", guestId }, () => removeGuestAction(guestId));
	}

	const failureAlert = failure ? (
		<Alert variant="destructive">
			<HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
			<AlertTitle>That change wasn&apos;t saved</AlertTitle>
			<AlertDescription>{failure}</AlertDescription>
		</Alert>
	) : null;

	const dialog = (
		<AddGuestsDialog
			eventId={eventId}
			eventDesignId={eventDesignId}
			existingNames={listed.map(guest => guest.name)}
			open={adding}
			onOpenChange={setAdding}
		/>
	);

	// The failure alert and the dialog stay in the same places in the tree, so
	// swapping the empty state for the list (pasting the first guests, or a
	// failed removal of the last one) does not remount them. A remounted dialog
	// would lose the "Added 2 guests." message.
	if (listed.length === 0) {
		return (
			<>
				{failureAlert}
				<Empty>
					<EmptyHeader>
						<EmptyMedia>
							<HugeiconsIcon icon={UserAdd01Icon} strokeWidth={1.5} className="text-gold size-18" />
						</EmptyMedia>
						<EmptyTitle>
							<h3>No guests yet</h3>
						</EmptyTitle>
						<EmptyDescription>
							Add guests one at a time, or paste a list with one guest per line. Each guest gets
							their own invitation link.
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button onClick={() => setAdding(true)}>
							<HugeiconsIcon icon={Add01Icon} strokeWidth={2} data-icon="inline-start" />
							Add guests
						</Button>
					</EmptyContent>
				</Empty>
				{dialog}
			</>
		);
	}

	return (
		<>
			{failureAlert}
			<div className="flex min-w-0 flex-col gap-4">
				<GuestListToolbar
					eventId={eventId}
					guests={listed}
					filter={filter}
					query={query}
					onFilterChange={setFilter}
					onQueryChange={setQuery}
					onAddGuests={() => setAdding(true)}
				/>
				{share.canShare ? null : (
					<p className="text-muted-foreground text-small">
						Publish the event first. Links don&apos;t work while it is a draft.
					</p>
				)}
				<p className="sr-only" aria-live="polite">
					{shown.length === 1 ? "1 guest shown" : `${shown.length} guests shown`}
				</p>
				{shown.length === 0 ? (
					<Empty>
						<EmptyHeader>
							<EmptyTitle>
								<h3>No guests match</h3>
							</EmptyTitle>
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
						eventDesignId={eventDesignId}
						onSave={saveGuest}
						onRemove={removeGuest}
						share={{ ...share, onSent: markSentAction, onReminded: markRemindedAction }}
					/>
				)}
			</div>
			{dialog}
		</>
	);
}
