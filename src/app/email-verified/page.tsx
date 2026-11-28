import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthPageSkeleton, EmailVerifiedPage } from "@/features/auth/components/email-link-pages";
import { privatePage } from "@/features/seo/utils/site-metadata";

export const metadata: Metadata = { ...privatePage, title: "Verify your email" };

export default function Page(props: PageProps<"/email-verified">) {
	return (
		<Suspense fallback={<AuthPageSkeleton />}>
			<EmailVerifiedPage searchParams={props.searchParams} />
		</Suspense>
	);
}
