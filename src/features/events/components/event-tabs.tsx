"use client";

import type { ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type EventTabsProps = {
	eventId: string;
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
export function EventTabs({ eventId, details, guests, share }: EventTabsProps) {
	return (
		<Tabs defaultValue="details">
			<TabsList>
				<TabsTrigger value="details">Details</TabsTrigger>
				<TabsTrigger value="guests">Guests</TabsTrigger>
				<TabsTrigger value="share">Share</TabsTrigger>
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
