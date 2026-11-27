import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form";

const sendVerificationUrl = "*/api/auth/send-verification-email";

describe("ResendVerificationForm", () => {
	it("should show an error on the email field when it is submitted empty", async () => {
		const { user } = renderWithProviders(<ResendVerificationForm />);

		await user.click(screen.getByRole("button", { name: /send a new link/i }));

		expect(await screen.findByText("Enter your email")).toBeVisible();
		expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
	});

	it("should ask for a new verification email and say it was sent", async () => {
		let body: unknown;
		server.use(
			http.post(sendVerificationUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json({ status: true });
			})
		);
		const { user } = renderWithProviders(<ResendVerificationForm />);

		await user.type(screen.getByLabelText("Email"), "amina@example.com");
		await user.click(screen.getByRole("button", { name: /send a new link/i }));

		expect(await screen.findByRole("status")).toHaveTextContent(
			"If amina@example.com needs verifying, a new link is on its way."
		);
		expect(body).toEqual({ email: "amina@example.com" });
	});

	it("should show the error when the server refuses", async () => {
		server.use(http.post(sendVerificationUrl, () => HttpResponse.json({}, { status: 429 })));
		const { user } = renderWithProviders(<ResendVerificationForm />);

		await user.type(screen.getByLabelText("Email"), "amina@example.com");
		await user.click(screen.getByRole("button", { name: /send a new link/i }));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Too many attempts. Wait a minute and try again."
		);
	});
});
