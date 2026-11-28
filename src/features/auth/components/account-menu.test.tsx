import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it } from "vitest";

import { AccountMenu } from "@/features/auth/components/account-menu";

describe("AccountMenu", () => {
	it("should link to the account settings above Sign out when the host opens the menu", async () => {
		const { user } = renderWithProviders(
			<AccountMenu name="Karim Ahmed" email="host@example.test" />
		);

		await user.click(screen.getByRole("button", { name: "Account menu for Karim Ahmed" }));

		const items = await screen.findAllByRole("menuitem");
		expect(items.map(item => item.textContent)).toEqual(["Account settings", "Sign out"]);
		expect(screen.getByRole("menuitem", { name: "Account settings" })).toHaveAttribute(
			"href",
			"/account"
		);
	});
});
