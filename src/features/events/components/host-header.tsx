import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { AccountMenu } from "@/features/auth/components/account-menu";
import { requireHost } from "@/features/auth/utils/session";
import { Logo } from "@/features/brand/components/logo";

function HeaderFrame({ children }: { children: ReactNode }) {
	return (
		<header className="bg-background/90 sticky top-0 z-20 border-b backdrop-blur">
			<div className="mx-auto flex min-h-15 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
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
			<Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/events" />}>
				Your events
			</Button>
			<AccountMenu name={host.name} email={host.email} />
		</HeaderFrame>
	);
}

export function HostHeaderSkeleton() {
	return (
		<HeaderFrame>
			<Skeleton className="h-8 w-24" />
			<Skeleton className="size-9 rounded-full" />
		</HeaderFrame>
	);
}
