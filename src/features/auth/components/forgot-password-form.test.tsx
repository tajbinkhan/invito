import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

const requestResetUrl = "*/api/auth/request-password-reset";

describe("ForgotPasswordForm", () => {
	it.each([
		["empty", "", "Enter your email"],
		["not an email", "amina", "Enter a valid email"]
	])("should show an error on the email field when it is %s", async (_label, email, message) => {
		const { user } = renderWithProviders(<ForgotPasswordForm />);

		if (email) {
			await user.type(screen.getByLabelText("Email"), email);
		}
		await user.click(screen.getByRole("button", { name: /send reset link/i }));

		expect(await screen.findByText(message)).toBeVisible();
		expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
	});

	it("should ask for a reset link and tell the host to check their email when it is sent", async () => {
		let body: unknown;
		server.use(
			http.post(requestResetUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json({ status: true, message: "ok" });
			})
		);
		const { user } = renderWithProviders(<ForgotPasswordForm />);

		await user.type(screen.getByLabelText("Email"), "amina@example.com");
		await user.click(screen.getByRole("button", { name: /send reset link/i }));

		expect(await screen.findByRole("heading", { name: "Check your email" })).toBeVisible();
		expect(screen.getByText(/amina@example\.com/)).toBeVisible();
		expect(body).toEqual({ email: "amina@example.com", redirectTo: "/reset-password" });
	});

	it("should show the error and keep the form when the server refuses", async () => {
		server.use(http.post(requestResetUrl, () => HttpResponse.json({}, { status: 429 })));
		const { user } = renderWithProviders(<ForgotPasswordForm />);

		await user.type(screen.getByLabelText("Email"), "amina@example.com");
		await user.click(screen.getByRole("button", { name: /send reset link/i }));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Too many attempts. Wait a minute and try again."
		);
		expect(screen.getByLabelText("Email")).toBeVisible();
	});
});
