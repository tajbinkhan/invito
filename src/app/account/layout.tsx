import { Suspense } from "react";

import { HostHeader, HostHeaderSkeleton } from "@/features/events/components/host-header";

export default function AccountLayout({ children }: LayoutProps<"/account">) {
	return (
		<>
			<Suspense fallback={<HostHeaderSkeleton />}>
				<HostHeader />
			</Suspense>
			{children}
		</>
	);
}
