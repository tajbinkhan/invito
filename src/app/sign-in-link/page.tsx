import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthPageSkeleton, SignInLinkPage } from "@/features/auth/components/email-link-pages";
import { privatePage } from "@/features/seo/utils/site-metadata";

export const metadata: Metadata = { ...privatePage, title: "Sign in with an email link" };

export default function Page(props: PageProps<"/sign-in-link">) {
	return (
		<Suspense fallback={<AuthPageSkeleton />}>
			<SignInLinkPage searchParams={props.searchParams} />
		</Suspense>
	);
}
