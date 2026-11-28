import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { AccountNav } from "@/features/auth/components/account-nav";
import { getCurrentHost } from "@/features/auth/utils/session";

vi.mock("@/features/auth/utils/session", () => ({ getCurrentHost: vi.fn() }));

describe("AccountNav", () => {
	it("should show the host's events link and account menu when signed in", async () => {
		vi.mocked(getCurrentHost).mockResolvedValue({
			id: "host-1",
			name: "Karim Ahmed",
			email: "host@example.test"
		});

		renderWithProviders(await AccountNav());

		expect(screen.getByRole("button", { name: "Your events" })).toHaveAttribute("href", "/events");
		expect(screen.getByRole("button", { name: "Account menu for Karim Ahmed" })).toBeVisible();
		expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
	});

	it("should show the sign-in links to a visitor", async () => {
		vi.mocked(getCurrentHost).mockResolvedValue(null);

		renderWithProviders(await AccountNav());

		expect(screen.getByRole("button", { name: "Sign in" })).toHaveAttribute("href", "/sign-in");
		expect(screen.getByRole("button", { name: "Create an account" })).toHaveAttribute(
			"href",
			"/sign-up"
		);
		expect(screen.queryByRole("button", { name: "Your events" })).toBeNull();
	});
});
