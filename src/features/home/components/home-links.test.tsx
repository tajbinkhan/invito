import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it } from "vitest";

import { FooterLinks, MakeCardButton } from "@/features/home/components/home-links";

describe("MakeCardButton", () => {
	it.each([
		[false, "Make your card", "/sign-up"],
		[true, "Make a new card", "/events/new"]
	])("should say and lead to the right place when signed in is %s", (signedIn, label, href) => {
		renderWithProviders(<MakeCardButton signedIn={signedIn} />);

		expect(screen.getByRole("button", { name: label })).toHaveAttribute("href", href);
	});
});

describe("FooterLinks", () => {
	it("should offer sign-up and sign-in to a visitor", () => {
		renderWithProviders(<FooterLinks />);

		expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute(
			"href",
			"/sign-up"
		);
		expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-in");
	});

	it("should offer the host's events and a new event when signed in", () => {
		renderWithProviders(<FooterLinks signedIn />);

		expect(screen.getByRole("link", { name: "Your events" })).toHaveAttribute("href", "/events");
		expect(screen.getByRole("link", { name: "New event" })).toHaveAttribute("href", "/events/new");
		expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
	});

	it.each([false, true])(
		"should link to the privacy policy and terms when signed in is %s",
		signedIn => {
			renderWithProviders(<FooterLinks signedIn={signedIn} />);

			expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
			expect(screen.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
		}
	);
});
