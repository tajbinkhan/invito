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
		<Badge variant={draft ? "warning" : "success"} dot className={className}>
			{draft ? "Draft" : "Published"}
		</Badge>
	);
}
