import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthPageSkeleton, EmailChangePage } from "@/features/auth/components/email-link-pages";
import { privatePage } from "@/features/seo/utils/site-metadata";

export const metadata: Metadata = { ...privatePage, title: "Change your email" };

export default function Page(props: PageProps<"/email-change">) {
	return (
		<Suspense fallback={<AuthPageSkeleton />}>
			<EmailChangePage searchParams={props.searchParams} />
		</Suspense>
	);
}
