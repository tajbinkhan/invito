import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it } from "vitest";

import { PrivacyPolicy } from "@/features/legal/components/privacy-policy";
import { legalDetails } from "@/features/legal/utils/legal-details";

describe("PrivacyPolicy", () => {
	it("should show the title and the last updated date from legal-details", () => {
		renderWithProviders(<PrivacyPolicy />);

		expect(screen.getByRole("heading", { level: 1, name: "Privacy policy" })).toBeVisible();
		expect(screen.getByText("28 November 2026")).toHaveAttribute(
			"datetime",
			legalDetails.lastUpdated
		);
	});

	it.each([
		"What we store about hosts",
		"What we store about guests",
		"Invitation links work like passwords",
		"Who else handles the data",
		"Cookies",
		"How long we keep data",
		"Deleting your account",
		"If you are a guest",
		"Contact"
	])("should have the %s section when rendered", name => {
		renderWithProviders(<PrivacyPolicy />);

		expect(screen.getByRole("region", { name })).toBeVisible();
	});

	it("should link the contact email from legal-details when a guest needs removal", () => {
		renderWithProviders(<PrivacyPolicy />);

		const guestSection = within(screen.getByRole("region", { name: "If you are a guest" }));
		expect(guestSection.getByRole("link", { name: legalDetails.contactEmail })).toHaveAttribute(
			"href",
			`mailto:${legalDetails.contactEmail}`
		);
	});

	it("should link back to home and to the terms when rendered", () => {
		renderWithProviders(<PrivacyPolicy />);

		const footer = within(screen.getByRole("navigation", { name: "Footer" }));
		expect(footer.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
		expect(footer.getByRole("link", { name: "Terms of service" })).toHaveAttribute(
			"href",
			"/terms"
		);
	});
});
