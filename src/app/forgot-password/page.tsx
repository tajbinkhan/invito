import type { Metadata } from "next";
import Link from "next/link";

import { AuthPage } from "@/features/auth/components/auth-page";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { privatePage } from "@/features/seo/utils/site-metadata";

export const metadata: Metadata = { ...privatePage, title: "Forgot your password" };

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
