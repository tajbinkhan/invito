import { failSendVerificationEmail, sendVerificationEmailUrl } from "../../../../test/mocks/auth";
import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { ResendVerificationForm } from "@/features/auth/components/resend-verification-form";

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
			http.post(sendVerificationEmailUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json({ status: true });
			})
		);
		const { user } = renderWithProviders(<ResendVerificationForm />);

		await user.type(screen.getByLabelText("Email"), "amina@example.com");
		await user.click(screen.getByRole("button", { name: /send a new link/i }));

		expect(await screen.findByRole("status")).toHaveTextContent(
			"If amina@example.com needs verifying, we've sent a link."
		);
		expect(body).toEqual({ email: "amina@example.com" });
	});

	it("should show the same status when the server rejects an unknown email", async () => {
		failSendVerificationEmail(400, "USER_NOT_FOUND");
		const { user } = renderWithProviders(<ResendVerificationForm />);

		await user.type(screen.getByLabelText("Email"), "nobody@example.com");
		await user.click(screen.getByRole("button", { name: /send a new link/i }));

		expect(await screen.findByRole("status")).toHaveTextContent(
			"If nobody@example.com needs verifying, we've sent a link."
		);
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
	});

	it("should show the rate limit message when the server returns 429", async () => {
		failSendVerificationEmail(429);
		const { user } = renderWithProviders(<ResendVerificationForm />);

		await user.type(screen.getByLabelText("Email"), "amina@example.com");
		await user.click(screen.getByRole("button", { name: /send a new link/i }));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Too many attempts. Wait a minute and try again."
		);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});
});
