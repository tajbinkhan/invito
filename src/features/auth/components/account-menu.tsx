"use client";

import { Logout01Icon, UserSettings01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/lib/auth-client";

import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

type AccountMenuProps = {
	name: string;
	email: string;
};

/** Up to two initials from the host's name, or the first letter of their email. */
function initials(name: string, email: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	const letters = parts.length > 0 ? parts.slice(0, 2).map(part => part[0]) : [email[0] ?? "?"];
	return letters.join("").toUpperCase();
}

/** The host's initials, opening a menu with who is signed in, Account settings and Sign out. */
export function AccountMenu({ name, email }: AccountMenuProps) {
	const router = useRouter();
	const [pending, setPending] = useState(false);

	async function signOut() {
		setPending(true);
		await authClient.signOut();
		router.push("/");
		router.refresh();
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="secondary"
						size="icon"
						className="bg-accent text-primary hover:bg-accent size-9 border text-sm font-bold"
						aria-label={`Account menu for ${name || email}`}
					/>
				}
			>
				{initials(name, email)}
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="min-w-56">
				<DropdownMenuGroup>
					<DropdownMenuLabel className="font-normal break-all">
						Signed in as {email}
					</DropdownMenuLabel>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuItem render={<Link href="/account" />}>
					<HugeiconsIcon icon={UserSettings01Icon} strokeWidth={2} />
					Account settings
				</DropdownMenuItem>
				<DropdownMenuItem disabled={pending} onClick={signOut}>
					<HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
					{pending ? "Signing out…" : "Sign out"}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
