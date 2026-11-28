import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthPageSkeleton, ResetPasswordPage } from "@/features/auth/components/email-link-pages";
import { privatePage } from "@/features/seo/utils/site-metadata";

export const metadata: Metadata = { ...privatePage, title: "Reset your password" };

export default function Page(props: PageProps<"/reset-password">) {
	return (
		<Suspense fallback={<AuthPageSkeleton />}>
			<ResetPasswordPage searchParams={props.searchParams} />
		</Suspense>
	);
}
