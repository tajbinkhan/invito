import Link from "next/link";

import type { Host } from "@/lib/auth/get-host";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { AccountMenu } from "./account-menu";

// The header's account links, with no session reading of their own, so any
// page can render them. AccountNav (account-nav.tsx) picks one for the
// current visitor.

/** For a signed-in host: Your events and the account menu. */
export function SignedInNav({ host }: { host: Pick<Host, "name" | "email"> }) {
	return (
		<>
			<Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/events" />}>
				Your events
			</Button>
			<AccountMenu name={host.name} email={host.email} />
		</>
	);
}

/** For a visitor: Sign in and Create an account. */
export function SignedOutNav() {
	return (
		<>
			<Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/sign-in" />}>
				Sign in
			</Button>
			<Button size="sm" nativeButton={false} render={<Link href="/sign-up" />}>
				Create an account
			</Button>
		</>
	);
}

export function AccountNavSkeleton() {
	return (
		<>
			<Skeleton className="h-8 w-24" />
			<Skeleton className="size-9 rounded-full" />
		</>
	);
}
