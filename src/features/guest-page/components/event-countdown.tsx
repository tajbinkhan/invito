"use client";

import { Fragment } from "react";

import { cn } from "@/lib/utils";

import { Skeleton } from "@/components/ui/skeleton";

import type { EventLanguage } from "@/features/card-content/types/event-language";
import { useNow } from "@/features/guest-page/hooks/use-now";
import { countdownTo, formatCountdown } from "@/features/guest-page/utils/countdown";
import { skeletonClass } from "@/features/guest-page/utils/guest-page-classes";
import { guestPageText } from "@/features/guest-page/utils/guest-page-text";

type EventCountdownProps = {
	startsAt: Date;
	language: EventLanguage;
};

/** The live time left until the event, in the event language. */
export function EventCountdown({ startsAt, language }: EventCountdownProps) {
	const now = useNow();
	const text = guestPageText[language];

	// One fixed-height row in every state, so the closed panel never clips it.
	if (!now) return <Skeleton className={cn(skeletonClass, "mx-auto h-6 w-56")} />;

	const left = countdownTo(startsAt, now);
	if (!left) {
		return <p className="flex h-6 items-center justify-center font-semibold">{text.started}</p>;
	}

	return (
		<p role="timer" className="gp-muted flex h-6 items-center justify-center text-sm tabular-nums">
			<span>
				{formatCountdown(left, language).map(part => (
					<Fragment key={part.unit}>
						<b className="font-semibold text-(--gp-ink)">{part.value}</b> {part.unit}{" "}
					</Fragment>
				))}
				{text.remaining}
			</span>
		</p>
	);
}
