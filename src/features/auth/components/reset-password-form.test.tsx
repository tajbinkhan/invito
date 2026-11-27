import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

const resetUrl = "*/api/auth/reset-password";

async function fillIn(
	user: ReturnType<typeof renderWithProviders>["user"],
	password: string,
	confirmPassword: string
) {
	await user.type(screen.getByLabelText("New password"), password);
	await user.type(screen.getByLabelText("Confirm new password"), confirmPassword);
	await user.click(screen.getByRole("button", { name: /set new password/i }));
}

describe("ResetPasswordForm", () => {
	it("should show an error on the new password when it is too short", async () => {
		const { user } = renderWithProviders(<ResetPasswordForm token="reset-token" />);

		await fillIn(user, "short", "short");

		expect(await screen.findByText("Use at least 8 characters")).toBeVisible();
		expect(screen.getByLabelText("New password")).toHaveAttribute("aria-invalid", "true");
	});

	it("should show an error on the confirmation when the passwords differ", async () => {
		const { user } = renderWithProviders(<ResetPasswordForm token="reset-token" />);

		await fillIn(user, "a-new-password", "another-password");

		expect(await screen.findByText("The passwords don't match")).toBeVisible();
		expect(screen.getByLabelText("Confirm new password")).toHaveAttribute("aria-invalid", "true");
	});

	it("should send the token and new password and offer sign-in when the reset succeeds", async () => {
		let body: unknown;
		server.use(
			http.post(resetUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json({ status: true });
			})
		);
		const { user } = renderWithProviders(<ResetPasswordForm token="reset-token" />);

		await fillIn(user, "a-new-password", "a-new-password");

		expect(await screen.findByRole("heading", { name: "Your password is changed" })).toBeVisible();
		expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-in");
		expect(body).toEqual({ token: "reset-token", newPassword: "a-new-password" });
	});

	it("should say the link is not valid when the server rejects the token", async () => {
		server.use(
			http.post(resetUrl, () =>
				HttpResponse.json({ code: "INVALID_TOKEN", message: "Invalid token" }, { status: 400 })
			)
		);
		const { user } = renderWithProviders(<ResetPasswordForm token="reset-token" />);

		await fillIn(user, "a-new-password", "a-new-password");

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"This reset link is not valid or has expired. Ask for a new one."
		);
	});
});
