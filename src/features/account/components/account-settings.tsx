import type { ReactNode } from "react";

import { db } from "@/lib/db";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { ChangeEmailForm } from "./change-email-form";
import { ChangePasswordForm } from "./change-password-form";
import { DeleteAccountDialog } from "./delete-account-dialog";
import { ProfileForm } from "./profile-form";
import { SetPasswordNote } from "./set-password-note";
import { hostHasPassword } from "@/features/account/utils/has-password";
import { requireHost } from "@/features/auth/utils/session";

type SectionProps = {
	id: string;
	title: string;
	description: string;
	children: ReactNode;
	className?: string;
};

function Section({ id, title, description, children, className }: SectionProps) {
	const headingId = `account-${id}-heading`;
	return (
		<section aria-labelledby={headingId}>
			<Card className={className}>
				<CardHeader>
					<CardTitle>
						<h2 id={headingId}>{title}</h2>
					</CardTitle>
					<CardDescription>{description}</CardDescription>
				</CardHeader>
				<CardContent>{children}</CardContent>
			</Card>
		</section>
	);
}

function PageHeading() {
	return (
		<header className="flex flex-col gap-2">
			<h1 className="font-heading text-4xl leading-tight font-medium">Account settings</h1>
			<p className="text-muted-foreground text-sm">Your name, email, password and account.</p>
		</header>
	);
}

/**
 * The /account screen. Reads the session and the host's sign-in methods on the
 * server, so render it inside <Suspense> with AccountSettingsSkeleton.
 */
export async function AccountSettings() {
	const host = await requireHost();
	const hasPassword = await hostHasPassword(db, host.id);

	return (
		<div className="flex flex-col gap-6">
			<PageHeading />
			<Section id="profile" title="Profile" description="How your name shows in Invito.">
				<ProfileForm name={host.name} />
			</Section>
			<Section
				id="email"
				title="Email"
				description="The address you sign in with. Invito sends your sign-in and password emails here."
			>
				<ChangeEmailForm email={host.email} />
			</Section>
			<Section
				id="password"
				title="Password"
				description={
					hasPassword ? "Change the password you sign in with." : "Add a password to sign in with."
				}
			>
				{hasPassword ? <ChangePasswordForm /> : <SetPasswordNote email={host.email} />}
			</Section>
			<Section
				id="delete"
				title="Delete account"
				description="Delete your account with all its events, guests and RSVPs. Every invitation link you sent stops working. This cannot be undone."
				className="border-destructive/35"
			>
				<DeleteAccountDialog email={host.email} hasPassword={hasPassword} />
			</Section>
		</div>
	);
}

export function AccountSettingsSkeleton() {
	return (
		<div className="flex flex-col gap-6" aria-busy="true">
			<PageHeading />
			{[0, 1, 2, 3].map(index => (
				<Skeleton key={index} className="h-56 w-full rounded-2xl" />
			))}
		</div>
	);
}
