import type { Metadata } from "next";
import Link from "next/link";

import { AuthPage } from "@/features/auth/components/auth-page";
import { SignInForm } from "@/features/auth/components/sign-in-form";

export const metadata: Metadata = { title: "Sign in | Invito" };

export default function SignInPage() {
	return (
		<AuthPage
			title="Sign in"
			description="Sign in to manage your events and guest lists."
			googleLabel="Sign in with Google"
			form={<SignInForm />}
			footer={
				<>
					New to Invito?{" "}
					<Link href="/sign-up" className="font-medium text-foreground underline underline-offset-4">
						Create an account
					</Link>
				</>
			}
		/>
	);
}
