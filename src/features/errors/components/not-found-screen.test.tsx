import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it } from "vitest";

import { NotFoundScreen } from "@/features/errors/components/not-found-screen";

describe("NotFoundScreen", () => {
	it("should show the heading and a link home when a page does not exist", () => {
		renderWithProviders(<NotFoundScreen />);

		expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
		expect(screen.getByRole("button", { name: "Go to the home page" })).toHaveAttribute(
			"href",
			"/"
		);
	});

	it("should link to the host's events as the second way out", () => {
		renderWithProviders(<NotFoundScreen />);

		expect(screen.getByRole("button", { name: "Your events" })).toHaveAttribute("href", "/events");
	});
});
