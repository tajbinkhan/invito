"use client";

import { type ReactNode, useState } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useUnsavedChanges } from "@/features/unsaved-changes/hooks/use-unsaved-changes";

/** A dot after a tab's name while that tab has unsaved edits, named for screen readers. */
function UnsavedDot({ show }: { show: boolean }) {
	if (!show) return null;
	return (
		<>
			<span aria-hidden="true" className="bg-warning size-2 rounded-full" />
			<span className="sr-only">, unsaved changes</span>
		</>
	);
}

export type EventTabsProps = {
	eventId: string;
	/** The tab shown first: Guests once the event is published, Details while it is a draft. */
	defaultTab?: "details" | "guests";
	/** The event's details form and design. */
	details: ReactNode;
	/** The guest list. */
	guests: ReactNode;
	/** The share message every guest gets. */
	share: ReactNode;
};

/**
 * Tabs on the event page. Details, Guests and Share stay mounted while hidden,
 * so unsaved edits survive a tab change. "Preview" shows the guest page as a
 * sample guest would see it, in a phone-sized frame of the host-only preview
 * route, and loads it again each time the tab opens.
 */
export function EventTabs({
	eventId,
	defaultTab = "details",
	details,
	guests,
	share
}: EventTabsProps) {
	const { isUnsaved } = useUnsavedChanges();
	// Only the first value counts: publishing refreshes the page with a new
	// default, and the host should stay on the tab they are on.
	const [initialTab] = useState(defaultTab);
	return (
		<Tabs defaultValue={initialTab}>
			<TabsList variant="line" className="w-full justify-start overflow-x-auto border-b pb-0">
				<TabsTrigger value="details">
					Details
					<UnsavedDot show={isUnsaved("details")} />
				</TabsTrigger>
				<TabsTrigger value="guests">
					Guests
					<UnsavedDot show={isUnsaved("paste")} />
				</TabsTrigger>
				<TabsTrigger value="share">
					Share
					<UnsavedDot show={isUnsaved("share")} />
				</TabsTrigger>
				<TabsTrigger value="preview">Preview</TabsTrigger>
			</TabsList>
			<TabsContent value="details" keepMounted className="flex flex-col gap-6 pt-4">
				{details}
			</TabsContent>
			<TabsContent value="guests" keepMounted className="flex flex-col gap-6 pt-4">
				{guests}
			</TabsContent>
			<TabsContent value="share" keepMounted className="flex flex-col gap-6 pt-4">
				{share}
			</TabsContent>
			<TabsContent value="preview" className="flex flex-col items-center gap-3 pt-4">
				<p className="text-muted-foreground max-w-md text-center text-sm">
					This is what a guest sees, with a sample guest name. Nothing here is recorded and nobody
					can reply from it.
				</p>
				<iframe
					title="Preview of the guest page"
					src={`/events/${eventId}/preview`}
					className="border-border h-176 max-h-[75dvh] w-full max-w-sm rounded-2xl border"
				/>
			</TabsContent>
		</Tabs>
	);
}
