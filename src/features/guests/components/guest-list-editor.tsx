"use client";

import { UserAdd01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Card, CardContent } from "@/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle
} from "@/components/ui/empty";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AddGuestForm } from "./add-guest-form";
import { GuestTable, type GuestTableShare } from "./guest-table";
import { PasteGuestsForm } from "./paste-guests-form";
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

/** Add one guest or paste a list, and share, edit or remove the guests already added. */
export function GuestListEditor({
	eventId,
	defaultSeatLimit,
	guests,
	share
}: GuestListEditorProps) {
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
							<PasteGuestsForm onAdd={pasted => addPastedGuestsAction(eventId, pasted)} />
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>

			<div className="min-w-0 lg:col-span-3">
				{guests.length === 0 ? (
					<Empty className="border">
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
					<GuestTable
						guests={guests}
						defaultSeatLimit={defaultSeatLimit}
						onSave={updateGuestAction}
						onRemove={removeGuestAction}
						share={{ ...share, onSent: markSentAction }}
					/>
				)}
			</div>
		</div>
	);
}
