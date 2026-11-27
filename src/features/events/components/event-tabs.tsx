"use client";

import type { ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type EventTabsProps = {
	eventId: string;
	/** The existing event page: details form and guests. */
	children: ReactNode;
};

/**
 * Tabs on the event page. "Preview" shows the guest page as a sample guest
 * would see it, in a phone-sized frame of the host-only preview route.
 */
export function EventTabs({ eventId, children }: EventTabsProps) {
	return (
		<Tabs defaultValue="event">
			<TabsList>
				<TabsTrigger value="event">Event</TabsTrigger>
				<TabsTrigger value="preview">Preview</TabsTrigger>
			</TabsList>
			<TabsContent value="event" className="flex flex-col gap-6 pt-4">
				{children}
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
