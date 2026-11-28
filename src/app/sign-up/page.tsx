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
			title="Create your account"
			description="You make the cards and keep the guest list. Your guests never need an account."
			googleLabel="Sign up with Google"
			form={<SignUpForm />}
			footer={
				<>
					Already have an account?{" "}
					<Link href="/sign-in" className="text-primary font-semibold underline underline-offset-3">
						Sign in
					</Link>
				</>
			}
		/>
	);
}
