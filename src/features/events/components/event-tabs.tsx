"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, useState } from "react";

import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { DesignId } from "@/features/designs/schemas/design-id";
import { useUnsavedChanges } from "@/features/unsaved-changes/hooks/use-unsaved-changes";

const tabValues = ["details", "guests", "share", "preview"];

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
	/** Shown beside the Guests tab's name. */
	guestCount?: number;
	/** The event's details form and design. */
	details: ReactNode;
	/** The guest list. */
	guests: ReactNode;
	/** The share message every guest gets. */
	share: ReactNode;
	/**
	 * The designs the guests see, the event's first. With more than one, the
	 * Preview tab lets the host pick which to preview.
	 */
	previewDesigns?: { value: DesignId; label: string }[];
};

/** The host-only preview route, in one design or the event's. */
function previewSrc(eventId: string, designId: DesignId | null): string {
	const path = `/events/${eventId}/preview`;
	return designId ? `${path}?design=${designId}` : path;
}

/**
 * Tabs on the event page. Details, Guests and Share stay mounted while hidden,
 * so unsaved edits survive a tab change. "Preview" shows the guest page as a
 * sample guest would see it, in a phone-sized frame of the host-only preview
 * route, and loads it again each time the tab opens.
 */
export function EventTabs({
	eventId,
	defaultTab = "details",
	guestCount,
	details,
	guests,
	share,
	previewDesigns = []
}: EventTabsProps) {
	const { isUnsaved } = useUnsavedChanges();
	// Null: the event's design. A design no longer in use falls back to it.
	const [pickedDesign, setPickedDesign] = useState<DesignId | null>(null);
	const previewDesign =
		pickedDesign && previewDesigns.slice(1).some(option => option.value === pickedDesign)
			? pickedDesign
			: null;
	const previewOptions = previewDesigns.map((option, index) => ({
		value: option.value,
		label: index === 0 ? `${option.label} (event's design)` : option.label
	}));
	// Only the first default counts: publishing refreshes the page with a new
	// one, and the host should stay on the tab they are on. A ?tab= link (such
	// as "View as guest") switches tabs whenever it changes.
	const requested = useSearchParams().get("tab");
	const [tab, setTab] = useState<string>(
		requested && tabValues.includes(requested) ? requested : defaultTab
	);
	const [seenRequested, setSeenRequested] = useState(requested);
	if (requested !== seenRequested) {
		setSeenRequested(requested);
		if (requested && tabValues.includes(requested)) setTab(requested);
	}
	return (
		<Tabs value={tab} onValueChange={value => setTab(String(value))}>
			<TabsList
				variant="line"
				className="w-full justify-start overflow-x-auto max-sm:mask-r-from-88%"
			>
				<TabsTrigger value="details">
					Details
					<UnsavedDot show={isUnsaved("details")} />
				</TabsTrigger>
				<TabsTrigger value="guests">
					Guests
					{guestCount !== undefined ? (
						<span className="bg-secondary text-muted-foreground in-data-active:bg-accent in-data-active:text-primary rounded-full px-1.75 text-xs leading-5 tabular-nums">
							{guestCount}
						</span>
					) : null}
					<UnsavedDot show={isUnsaved("paste")} />
				</TabsTrigger>
				<TabsTrigger value="share">
					Message
					<UnsavedDot show={isUnsaved("share") || isUnsaved("reminder")} />
				</TabsTrigger>
				<TabsTrigger value="preview">Preview</TabsTrigger>
			</TabsList>
			<TabsContent value="details" keepMounted className="flex flex-col gap-6 pt-6">
				{details}
			</TabsContent>
			<TabsContent value="guests" keepMounted className="flex flex-col gap-6 pt-6">
				{guests}
			</TabsContent>
			<TabsContent value="share" keepMounted className="flex flex-col gap-6 pt-6">
				{share}
			</TabsContent>
			<TabsContent value="preview" className="flex flex-col items-center gap-4 pt-6">
				<p className="text-muted-foreground max-w-prose text-center">
					This is what a guest sees, with a sample guest name. Nothing here is recorded and nobody
					can reply from it.
				</p>
				{previewDesigns.length > 1 ? (
					<div className="flex w-full max-w-97.5 flex-col gap-2">
						<Label htmlFor="preview-design">Preview the design</Label>
						<Select
							value={previewDesign ?? previewDesigns[0].value}
							onValueChange={value => {
								const picked = previewDesigns.slice(1).find(option => option.value === value);
								setPickedDesign(picked?.value ?? null);
							}}
							items={previewOptions}
						>
							<SelectTrigger id="preview-design" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{previewOptions.map(option => (
									<SelectItem key={option.value} value={option.value}>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				) : null}
				<iframe
					title="Preview of the guest page"
					src={previewSrc(eventId, previewDesign)}
					className="border-bezel shadow-soft h-190 max-h-[78dvh] w-full max-w-97.5 rounded-[2.25rem] border-10"
				/>
			</TabsContent>
		</Tabs>
	);
}
