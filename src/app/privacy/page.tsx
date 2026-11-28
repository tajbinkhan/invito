import type { Metadata } from "next";

import { PrivacyPolicy } from "@/features/legal/components/privacy-policy";

export const metadata: Metadata = {
	title: "Privacy policy",
	description:
		"What Invito stores about hosts and guests, who handles it, how invitation links work and how to have your data removed.",
	alternates: { canonical: "/privacy" }
};

export default function PrivacyPage() {
	return <PrivacyPolicy />;
}
