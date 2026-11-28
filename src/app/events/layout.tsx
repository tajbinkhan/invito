import { Suspense } from "react";

import { HostHeader, HostHeaderSkeleton } from "@/features/events/components/host-header";

export default function EventsLayout({ children }: LayoutProps<"/events">) {
	return (
		<>
			<Suspense fallback={<HostHeaderSkeleton />}>
				<HostHeader />
			</Suspense>
			{children}
		</>
	);
}
