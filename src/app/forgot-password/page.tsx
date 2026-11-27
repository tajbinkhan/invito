import type { Metadata } from "next";
import Link from "next/link";

import { AuthPage } from "@/features/auth/components/auth-page";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export const metadata: Metadata = { title: "Forgot your password | Invito" };

export default function ForgotPasswordPage() {
	return (
		<AuthPage
			title="Forgot your password?"
			description="Enter the email you signed up with."
			form={<ForgotPasswordForm />}
			footer={
				<Link href="/sign-in" className="text-foreground font-medium underline underline-offset-4">
					Back to sign in
				</Link>
			}
		/>
	);
}
