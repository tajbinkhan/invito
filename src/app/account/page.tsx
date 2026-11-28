import type { Metadata } from "next";
import { Suspense } from "react";

import {
	AccountSettings,
	AccountSettingsSkeleton
} from "@/features/account/components/account-settings";
import { privatePage } from "@/features/seo/utils/site-metadata";

export const metadata: Metadata = { ...privatePage, title: "Account settings" };

export default function AccountPage() {
	return (
		<main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pt-8 pb-16 sm:px-6">
			<Suspense fallback={<AccountSettingsSkeleton />}>
				<AccountSettings />
			</Suspense>
		</main>
	);
}
