"use client";

import { type ReactNode, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { DetailsTab } from "./details-tab";
import { EventCountdown } from "./event-countdown";
import type { GuestPageText } from "@/features/guest-page/utils/guest-page-text";
import type { GuestPageContent } from "@/features/invitations/types/guest-page-content";

type GuestSheetProps = {
	page: GuestPageContent;
	text: GuestPageText;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

type SheetTab = { value: string; label: string; content: ReactNode };

/**
 * The panel at the bottom of the guest page. Closed, it shows the date and
 * the live countdown. Open, it holds the tabs.
 */
export function GuestSheet({ page, text, open, onOpenChange }: GuestSheetProps) {
	const panelId = useId();
	const [tab, setTab] = useState("details");

	// #8: add { value: "rsvp", label, content: <RsvpTab/> } here, and put the
	// RSVP button (or the guest's answer) in the peek row below.
	const tabs: SheetTab[] = [
		{ value: "details", label: text.details, content: <DetailsTab page={page} text={text} /> }
	];

	function openTo(value: string) {
		setTab(value);
		onOpenChange(true);
	}

	return (
		<section
			aria-label={text.details}
			data-open={open || undefined}
			className="gp-sheet absolute inset-x-0 bottom-0 z-30 mx-auto flex max-w-lg flex-col rounded-t-3xl"
			onKeyDown={event => {
				if (event.key === "Escape" && open) onOpenChange(false);
			}}
		>
			<Button
				variant="ghost"
				aria-expanded={open}
				aria-controls={panelId}
				aria-label={open ? text.closeDetails : text.showDetails}
				className="gp-handle-button mx-auto mt-2 h-6 w-24"
				onClick={() => onOpenChange(!open)}
			>
				<span className="gp-handle block h-1.5 w-10 rounded-full" />
			</Button>

			<div className="flex items-center justify-between gap-3 px-5 pt-1 pb-3">
				<div className="flex min-w-0 flex-col gap-0.5">
					<p className="gp-muted truncate text-sm">{page.card.dateLabel}</p>
					<EventCountdown startsAt={page.startsAt} language={page.language} />
				</div>
				<Button size="lg" className="gp-button-accent shrink-0" onClick={() => openTo("details")}>
					{text.details}
				</Button>
			</div>

			<div id={panelId} inert={!open} className="gp-sheet-panel flex min-h-0 flex-1 flex-col px-5">
				<Tabs value={tab} onValueChange={value => setTab(String(value))} className="min-h-0 flex-1">
					<TabsList className="gp-tabs-list w-full">
						{tabs.map(entry => (
							<TabsTrigger key={entry.value} value={entry.value} className="gp-tab">
								{entry.label}
							</TabsTrigger>
						))}
					</TabsList>
					{tabs.map(entry => (
						<TabsContent
							key={entry.value}
							value={entry.value}
							className="min-h-0 overflow-y-auto pb-8"
						>
							{entry.content}
						</TabsContent>
					))}
				</Tabs>
			</div>
		</section>
	);
}
