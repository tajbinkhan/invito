import Link from "next/link";
import type { ReactNode } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldSeparator } from "@/components/ui/field";

import { GoogleSignInButton } from "./google-sign-in-button";

type AuthPageProps = {
	title: string;
	description: string;
	googleLabel: string;
	form: ReactNode;
	footer: ReactNode;
};

// The shared frame for the sign-in and sign-up pages.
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
					<GoogleSignInButton label={googleLabel} />
					<FieldSeparator>or use your email</FieldSeparator>
					{form}
				</CardContent>
			</Card>
			<p className="text-sm text-muted-foreground">{footer}</p>
		</main>
	);
}
