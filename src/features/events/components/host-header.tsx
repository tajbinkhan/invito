import type { ReactNode } from "react";

import { AccountNavSkeleton, SignedInNav } from "@/features/auth/components/account-links";
import { requireHost } from "@/features/auth/utils/session";
import { Logo } from "@/features/brand/components/logo";

function HeaderFrame({ children }: { children: ReactNode }) {
	return (
		<header className="bg-background/90 sticky top-0 z-20 border-b backdrop-blur">
			<div className="mx-auto flex min-h-15 w-full max-w-290 items-center gap-3 px-4 sm:px-6">
				<Logo href="/events" />
				<nav aria-label="Main" className="ms-auto flex items-center gap-2">
					{children}
				</nav>
			</div>
		</header>
	);
}

/** The bar on every host screen: the logo, Your events and the account menu. Reads the session. */
export async function HostHeader() {
	const host = await requireHost();
	return (
		<HeaderFrame>
			<SignedInNav host={host} />
		</HeaderFrame>
	);
}

export function HostHeaderSkeleton() {
	return (
		<HeaderFrame>
			<AccountNavSkeleton />
		</HeaderFrame>
	);
}
