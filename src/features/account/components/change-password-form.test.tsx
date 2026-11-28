import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { ChangePasswordForm } from "@/features/account/components/change-password-form";

const changePasswordUrl = "*/api/auth/change-password";

const changed = { token: null, user: { id: "host-1" } };

const validValues = { current: "old-password", next: "a-new-password", confirm: "a-new-password" };

async function fillIn(
	user: ReturnType<typeof renderWithProviders>["user"],
	values: { current: string; next: string; confirm: string }
) {
	await user.type(screen.getByLabelText("Current password"), values.current);
	await user.type(screen.getByLabelText("New password"), values.next);
	await user.type(screen.getByLabelText("Confirm new password"), values.confirm);
	await user.click(screen.getByRole("button", { name: "Change password" }));
}

describe("ChangePasswordForm", () => {
	it("should show an error on each password field when it is submitted empty", async () => {
		const { user } = renderWithProviders(<ChangePasswordForm />);

		await user.click(screen.getByRole("button", { name: "Change password" }));

		expect(await screen.findByText("Enter your current password")).toBeVisible();
		expect(screen.getByText("Use at least 8 characters")).toBeVisible();
		expect(screen.getByLabelText("Current password")).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByLabelText("New password")).toHaveAttribute("aria-invalid", "true");
	});

	it("should show an error on the confirmation when the new passwords differ", async () => {
		const { user } = renderWithProviders(<ChangePasswordForm />);

		await fillIn(user, { ...validValues, confirm: "another-password" });

		expect(await screen.findByText("The passwords don't match")).toBeVisible();
		expect(screen.getByLabelText("Confirm new password")).toHaveAttribute("aria-invalid", "true");
	});

	it("should sign other devices out, clear the fields and say so when the change succeeds", async () => {
		let body: unknown;
		server.use(
			http.post(changePasswordUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json(changed);
			})
		);
		const { user } = renderWithProviders(<ChangePasswordForm />);

		await fillIn(user, validValues);

		expect(
			await screen.findByText("Password changed. Your other devices are signed out.")
		).toBeVisible();
		expect(body).toEqual({
			currentPassword: "old-password",
			newPassword: "a-new-password",
			revokeOtherSessions: true
		});
		expect(screen.getByLabelText("Current password")).toHaveValue("");
		expect(screen.getByLabelText("New password")).toHaveValue("");
	});

	it("should keep other devices signed in when the host turns that off", async () => {
		let body: unknown;
		server.use(
			http.post(changePasswordUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json(changed);
			})
		);
		const { user } = renderWithProviders(<ChangePasswordForm />);

		await user.click(screen.getByRole("switch", { name: "Sign out of other devices" }));
		await fillIn(user, validValues);

		expect(await screen.findByText("Password changed.")).toBeVisible();
		expect(body).toMatchObject({ revokeOtherSessions: false });
	});

	it("should put the server's error on the current password when it is wrong", async () => {
		server.use(
			http.post(changePasswordUrl, () =>
				HttpResponse.json(
					{ code: "INVALID_PASSWORD", message: "Invalid password" },
					{ status: 400 }
				)
			)
		);
		const { user } = renderWithProviders(<ChangePasswordForm />);

		await fillIn(user, validValues);

		expect(await screen.findByText("That password isn't right")).toBeVisible();
		expect(screen.getByLabelText("Current password")).toHaveAttribute("aria-invalid", "true");
		expect(screen.queryByText(/^Password changed/)).toBeNull();
	});

	it("should show a general error when the server fails", async () => {
		server.use(http.post(changePasswordUrl, () => HttpResponse.json({}, { status: 500 })));
		const { user } = renderWithProviders(<ChangePasswordForm />);

		await fillIn(user, validValues);

		expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong. Try again.");
	});

	it("should disable the button while changing the password", async () => {
		let release: () => void = () => {};
		server.use(
			http.post(changePasswordUrl, async () => {
				await new Promise<void>(resolve => {
					release = resolve;
				});
				return HttpResponse.json(changed);
			})
		);
		const { user } = renderWithProviders(<ChangePasswordForm />);

		await fillIn(user, validValues);

		expect(
			await screen.findByRole("button", { name: /change password/i, busy: true })
		).toBeDisabled();

		// Let the request finish so it does not outlive the test.
		release();
		expect(await screen.findByText(/^Password changed/)).toBeVisible();
	});
});
