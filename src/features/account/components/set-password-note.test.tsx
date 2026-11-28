import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { SetPasswordNote } from "@/features/account/components/set-password-note";

const requestResetUrl = "*/api/auth/request-password-reset";

const sendButton = { name: "Email me a link to set a password" };

describe("SetPasswordNote", () => {
	it("should say the account has no password and offer to email a link", () => {
		renderWithProviders(<SetPasswordNote email="amina@example.com" />);

		expect(screen.getByText(/Your account has no password/)).toBeVisible();
		expect(screen.getByRole("button", sendButton)).toBeEnabled();
	});

	it("should send the host's email with the reset page and say where the link went", async () => {
		let body: unknown;
		server.use(
			http.post(requestResetUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json({ status: true });
			})
		);
		const { user } = renderWithProviders(<SetPasswordNote email="amina@example.com" />);

		await user.click(screen.getByRole("button", sendButton));

		expect(await screen.findByRole("status")).toHaveTextContent(
			"We sent a link to amina@example.com."
		);
		expect(body).toEqual({ email: "amina@example.com", redirectTo: "/reset-password" });
		expect(screen.queryByRole("button", sendButton)).toBeNull();
	});

	it("should show an error and keep the button when the server refuses", async () => {
		server.use(http.post(requestResetUrl, () => HttpResponse.json({}, { status: 429 })));
		const { user } = renderWithProviders(<SetPasswordNote email="amina@example.com" />);

		await user.click(screen.getByRole("button", sendButton));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Too many attempts. Wait a minute and try again."
		);
		expect(screen.getByRole("button", sendButton)).toBeEnabled();
	});

	it("should disable the button while the email is on its way", async () => {
		let release: () => void = () => {};
		server.use(
			http.post(requestResetUrl, async () => {
				await new Promise<void>(resolve => {
					release = resolve;
				});
				return HttpResponse.json({ status: true });
			})
		);
		const { user } = renderWithProviders(<SetPasswordNote email="amina@example.com" />);

		await user.click(screen.getByRole("button", sendButton));

		expect(
			await screen.findByRole("button", { name: /email me a link to set a password/i, busy: true })
		).toBeDisabled();

		// Let the request finish so it does not outlive the test.
		release();
		expect(await screen.findByText(/We sent a link/)).toBeVisible();
	});
});
