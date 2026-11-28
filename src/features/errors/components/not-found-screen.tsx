import Link from "next/link";

import { Button } from "@/components/ui/button";

import { StatusScreen } from "./status-screen";

/** The root 404 page, for unknown URLs and notFound() calls. */
export function NotFoundScreen() {
	return (
		<StatusScreen
			title="Page not found"
			description="This page does not exist. The link may be wrong, or the page may have moved."
			actions={
				<>
					<Button nativeButton={false} render={<Link href="/" />}>
						Go to the home page
					</Button>
					<Button variant="outline" nativeButton={false} render={<Link href="/events" />}>
						Your events
					</Button>
				</>
			}
		/>
	);
}
