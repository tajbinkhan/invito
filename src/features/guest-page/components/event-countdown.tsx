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
	if (!now) return <Skeleton className={cn(skeletonClass, "h-11 w-48")} />;

	const left = countdownTo(startsAt, now);
	if (!left) return <p className="flex h-11 items-center font-semibold">{text.started}</p>;

	return (
		<p role="timer" className="flex h-11 items-center gap-3 tabular-nums">
			{formatCountdown(left, language).map(part => (
				<Fragment key={part.unit}>
					<span className="flex min-w-8 flex-col items-center leading-tight">
						<span className="text-lg font-semibold">{part.value}</span>{" "}
						<span className="gp-muted text-xs">{part.unit}</span>
					</span>{" "}
				</Fragment>
			))}
			<span className="sr-only">{text.remaining}</span>
		</p>
	);
}
