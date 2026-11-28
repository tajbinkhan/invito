import type { Metadata } from "next";

import { TermsOfService } from "@/features/legal/components/terms-of-service";

export const metadata: Metadata = {
	title: "Terms of service",
	description:
		"The terms for using Invito: your account, the guests you invite, acceptable use, no warranty, ending your use and governing law.",
	alternates: { canonical: "/terms" }
};

export default function TermsPage() {
	return <TermsOfService />;
}
