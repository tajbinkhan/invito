"use client";

// Error boundaries must be Client Components.
import { ErrorScreen } from "@/features/errors/components/error-screen";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
	return <ErrorScreen error={error} retry={retry} />;
}
