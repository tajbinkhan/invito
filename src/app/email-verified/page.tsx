import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthPageSkeleton, EmailVerifiedPage } from "@/features/auth/components/email-link-pages";

export const metadata: Metadata = { title: "Verify your email | Invito" };

export default function Page(props: PageProps<"/email-verified">) {
	return (
		<Suspense fallback={<AuthPageSkeleton />}>
			<EmailVerifiedPage searchParams={props.searchParams} />
		</Suspense>
	);
}
