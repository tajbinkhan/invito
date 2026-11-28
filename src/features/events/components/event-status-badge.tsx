import { cn } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";

import type { EventStatus } from "@/features/invitations/utils/invitations";

/** Draft in amber, Published in green, each with a dot so the colour is not the only signal. */
export function EventStatusBadge({
	status,
	className
}: {
	status: EventStatus;
	className?: string;
}) {
	const draft = status === "draft";
	return (
		<Badge
			variant="secondary"
			className={cn(
				"gap-1.5 before:size-1.5 before:rounded-full before:bg-current",
				draft ? "bg-warning-soft text-warning" : "bg-success-soft text-success",
				className
			)}
		>
			{draft ? "Draft" : "Published"}
		</Badge>
	);
}
