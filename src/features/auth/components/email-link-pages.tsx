import Link from "next/link";

import { forgotPasswordPath } from "@/lib/auth/auth-paths";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { AuthPage } from "./auth-page";
import { ResendVerificationForm } from "./resend-verification-form";
import { ResetPasswordForm } from "./reset-password-form";
import { afterSignInPath } from "./sign-in-form";
import { resetLinkResult, verifyLinkResult } from "@/features/auth/utils/email-link-result";

type SearchParamsPromise = Promise<Record<string, string | string[] | undefined>>;

const signInLink = (
	<Link href="/sign-in" className="text-primary font-semibold underline underline-offset-3">
		Back to sign in
	</Link>
);

// Shown while a page reads its query params.
export function AuthPageSkeleton() {
	return (
		<main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-12">
			<Skeleton className="h-6 w-20" />
			<Skeleton className="h-64 w-full max-w-sm" />
		</main>
	);
}

// After email sign-up: the verification email is on its way.
export function CheckEmailPage() {
	return (
		<AuthPage
			title="Check your email"
			badge={{ label: "Email sent", variant: "info" }}
			description="We sent you a link to verify your email address. Open it on this device to finish creating your account. The link works for one hour."
			form={
				<div className="flex flex-col gap-4">
					<p className="text-muted-foreground text-sm">
						No email? Check your spam folder, or ask for a new link.
					</p>
					<ResendVerificationForm />
				</div>
			}
			footer={signInLink}
		/>
	);
}

const verifyCopy = {
	expired: {
		title: "This link has expired",
		description: "Verification links work for one hour. Ask for a new one below."
	},
	invalid: {
		title: "This link is not valid",
		description: "It may have been used already. Ask for a new one below, or sign in."
	}
};

// Where the link in the verification email lands.
export async function EmailVerifiedPage({ searchParams }: { searchParams: SearchParamsPromise }) {
	const result = verifyLinkResult(await searchParams);

	if (result === "verified") {
		return (
			<AuthPage
				title="Your email is verified"
				badge={{ label: "Verified", variant: "success" }}
				description="You are signed in and can start making events."
				form={
					<Link href={afterSignInPath} className={buttonVariants({ size: "lg" })}>
						Go to your events
					</Link>
				}
			/>
		);
	}

	return (
		<AuthPage
			title={verifyCopy[result].title}
			description={verifyCopy[result].description}
			form={<ResendVerificationForm />}
			footer={signInLink}
		/>
	);
}

// Where the link in the reset email lands.
export async function ResetPasswordPage({ searchParams }: { searchParams: SearchParamsPromise }) {
	const result = resetLinkResult(await searchParams);

	if (!result.ok) {
		return (
			<AuthPage
				title="This reset link is not valid"
				description="Reset links work once, for one hour. Ask for a new one."
				form={
					<Link href={forgotPasswordPath} className={buttonVariants({ size: "lg" })}>
						Ask for a new link
					</Link>
				}
				footer={signInLink}
			/>
		);
	}

	return (
		<AuthPage
			title="Choose a new password"
			description="Your other devices will be signed out."
			form={<ResetPasswordForm token={result.token} />}
			footer={signInLink}
		/>
	);
}
