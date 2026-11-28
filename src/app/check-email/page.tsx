import type { Metadata } from "next";

import { CheckEmailPage } from "@/features/auth/components/email-link-pages";
import { privatePage } from "@/features/seo/utils/site-metadata";

export const metadata: Metadata = { ...privatePage, title: "Check your email" };

export default function Page() {
	return <CheckEmailPage />;
}
