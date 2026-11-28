import type { Metadata } from "next";
import Link from "next/link";

import { AuthPage } from "@/features/auth/components/auth-page";
import { SignUpForm } from "@/features/auth/components/sign-up-form";

export const metadata: Metadata = {
	title: "Create an account",
	alternates: { canonical: "/sign-up" }
};

export default function SignUpPage() {
	return (
		<AuthPage
			title="Create an account"
			description="Make invitation cards for your events and track RSVPs."
			googleLabel="Sign up with Google"
			form={<SignUpForm />}
			footer={
				<>
					Already have an account?{" "}
					<Link
						href="/sign-in"
						className="text-foreground font-medium underline underline-offset-4"
					>
						Sign in
					</Link>
				</>
			}
		/>
	);
}
