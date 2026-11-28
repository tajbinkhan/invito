"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

import { StatusScreen } from "./status-screen";
import { errorDigest } from "@/features/errors/utils/error-digest";

type ErrorScreenProps = {
	/** What was thrown. Its message is never shown, since it can carry server details. */
	error: unknown;
	/** Next.js's retry(), which fetches and renders the failed segment again. */
	retry: () => void;
};

/** The error boundary screen for error.tsx and global-error.tsx. */
export function ErrorScreen({ error, retry }: ErrorScreenProps) {
	const digest = errorDigest(error);
	return (
		<StatusScreen
			title="Something went wrong"
			description="This page could not load. Try again, or go back to the home page."
			actions={
				<>
					<Button onClick={() => retry()}>Try again</Button>
					<Button variant="outline" nativeButton={false} render={<Link href="/" />}>
						Go to the home page
					</Button>
				</>
			}
			footnote={
				digest ? (
					<p className="text-muted-foreground text-xs">
						Reference code <code className="font-mono">{digest}</code>
					</p>
				) : null
			}
		/>
	);
}
