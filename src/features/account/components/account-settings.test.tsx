import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { AccountSettings } from "@/features/account/components/account-settings";
import { hostHasPassword } from "@/features/account/utils/has-password";
import { requireHost } from "@/features/auth/utils/session";

// The screen's own data reads. The database is never reached in this test.
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/features/auth/utils/session", () => ({ requireHost: vi.fn() }));
vi.mock("@/features/account/utils/has-password", () => ({ hostHasPassword: vi.fn() }));

async function renderScreen(hasPassword: boolean) {
	vi.mocked(requireHost).mockResolvedValue({
		id: "host-1",
		name: "Karim Ahmed",
		email: "host@example.test"
	});
	vi.mocked(hostHasPassword).mockResolvedValue(hasPassword);
	return renderWithProviders(await AccountSettings());
}

describe("AccountSettings", () => {
	it("should show the host's name and email and the change password form when they have a password", async () => {
		await renderScreen(true);

		expect(screen.getByRole("heading", { name: "Account settings", level: 1 })).toBeVisible();
		expect(screen.getByLabelText("Name")).toHaveValue("Karim Ahmed");
		expect(screen.getByText("host@example.test")).toBeVisible();
		expect(screen.getByLabelText("New email")).toBeVisible();
		expect(screen.getByLabelText("Current password")).toBeVisible();
		expect(screen.queryByText(/Your account has no password/)).toBeNull();
		expect(screen.getByRole("button", { name: "Delete account" })).toBeVisible();
	});

	it("should show the set password note instead of the form when the host has no password", async () => {
		await renderScreen(false);

		expect(screen.getByText(/Your account has no password/)).toBeVisible();
		expect(screen.queryByLabelText("Current password")).toBeNull();
		expect(screen.getByRole("button", { name: "Email me a link to set a password" })).toBeVisible();
	});
});
