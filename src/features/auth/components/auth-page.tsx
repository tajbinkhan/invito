import Link from "next/link";
import type { ReactNode } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldSeparator } from "@/components/ui/field";

import { GoogleSignInButton } from "./google-sign-in-button";

type AuthPageProps = {
	title: string;
	description: string;
	// Shows "Sign in with Google" above the form when set.
	googleLabel?: string;
	form: ReactNode;
	footer?: ReactNode;
};

// The shared frame for the sign-in, sign-up and email pages.
export function AuthPage({ title, description, googleLabel, form, footer }: AuthPageProps) {
	return (
		<main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-12">
			<Link href="/" className="font-heading text-lg font-semibold">
				Invito
			</Link>
			<Card className="w-full max-w-sm">
				<CardHeader>
					<CardTitle>
						<h1>{title}</h1>
					</CardTitle>
					<CardDescription>{description}</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-6">
					{googleLabel ? (
						<>
							<GoogleSignInButton label={googleLabel} />
							<FieldSeparator>or use your email</FieldSeparator>
						</>
					) : null}
					{form}
				</CardContent>
			</Card>
			{footer ? <p className="text-muted-foreground text-sm">{footer}</p> : null}
		</main>
	);
}
