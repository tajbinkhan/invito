import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it } from "vitest";

import { TermsOfService } from "@/features/legal/components/terms-of-service";
import { legalDetails } from "@/features/legal/utils/legal-details";

describe("TermsOfService", () => {
	it("should show the title when rendered", () => {
		renderWithProviders(<TermsOfService />);

		expect(screen.getByRole("heading", { level: 1, name: "Terms of service" })).toBeVisible();
	});

	it.each([
		"What Invito does",
		"The guests you invite and the data you enter",
		"Acceptable use",
		"No warranty",
		"Ending your use",
		"Changes to these terms",
		"Governing law",
		"Contact"
	])("should have the %s section when rendered", name => {
		renderWithProviders(<TermsOfService />);

		expect(screen.getByRole("region", { name })).toBeVisible();
	});

	it("should name the governing country from legal-details when rendered", () => {
		renderWithProviders(<TermsOfService />);

		expect(screen.getByRole("region", { name: "Governing law" })).toHaveTextContent(
			`The laws of ${legalDetails.governingCountry} govern these terms.`
		);
	});

	it("should send every dispute to the governing country's courts only when rendered", () => {
		renderWithProviders(<TermsOfService />);

		const governingLaw = screen.getByRole("region", { name: "Governing law" });
		expect(governingLaw).toHaveTextContent(`only the courts of ${legalDetails.governingCountry}`);
		expect(governingLaw).not.toHaveTextContent(/where you live|local courts/);
	});

	it("should link the contact email from legal-details when rendered", () => {
		renderWithProviders(<TermsOfService />);

		const contact = within(screen.getByRole("region", { name: "Contact" }));
		expect(contact.getByRole("link", { name: legalDetails.contactEmail })).toHaveAttribute(
			"href",
			`mailto:${legalDetails.contactEmail}`
		);
	});
});
