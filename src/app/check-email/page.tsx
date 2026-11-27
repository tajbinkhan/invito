import type { Metadata } from "next";

import { CheckEmailPage } from "@/features/auth/components/email-link-pages";

export const metadata: Metadata = { title: "Check your email | Invito" };

export default function Page() {
	return <CheckEmailPage />;
}
