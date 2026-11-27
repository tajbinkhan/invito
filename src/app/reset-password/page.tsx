import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthPageSkeleton, ResetPasswordPage } from "@/features/auth/components/email-link-pages";

export const metadata: Metadata = { title: "Reset your password | Invito" };

export default function Page(props: PageProps<"/reset-password">) {
	return (
		<Suspense fallback={<AuthPageSkeleton />}>
			<ResetPasswordPage searchParams={props.searchParams} />
		</Suspense>
	);
}
