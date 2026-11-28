import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { SignInLinkForm } from "@/features/auth/components/sign-in-link-form";

const signInLinkUrl = "*/api/auth/sign-in/magic-link";

describe("SignInLinkForm", () => {
	it.each([
		["empty", "", "Enter your email"],
		["not an email", "amina", "Enter a valid email"]
	])("should show an error on the email field when it is %s", async (_label, email, message) => {
		const { user } = renderWithProviders(<SignInLinkForm />);

		if (email) {
			await user.type(screen.getByLabelText("Email"), email);
		}
		await user.click(screen.getByRole("button", { name: /send sign-in link/i }));

		expect(await screen.findByText(message)).toBeVisible();
		expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
	});

	it("should ask for a sign-in link and tell the host to check their email when it is sent", async () => {
		let body: unknown;
		server.use(
			http.post(signInLinkUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json({ status: true });
			})
		);
		const { user } = renderWithProviders(<SignInLinkForm />);

		await user.type(screen.getByLabelText("Email"), "amina@example.com");
		await user.click(screen.getByRole("button", { name: /send sign-in link/i }));

		expect(await screen.findByRole("heading", { name: "Check your email" })).toBeVisible();
		expect(screen.getByText(/amina@example\.com/)).toBeVisible();
		expect(body).toEqual({
			email: "amina@example.com",
			callbackURL: "/events",
			errorCallbackURL: "/sign-in-link"
		});
	});

	it("should say there is no account and offer sign-up when the address has no account", async () => {
		server.use(
			http.post(signInLinkUrl, () =>
				HttpResponse.json(
					{ code: "NO_ACCOUNT_FOR_EMAIL", message: "No account uses this email." },
					{ status: 404 }
				)
			)
		);
		const { user } = renderWithProviders(<SignInLinkForm />);

		await user.type(screen.getByLabelText("Email"), "nobody@example.com");
		await user.click(screen.getByRole("button", { name: /send sign-in link/i }));

		expect(
			await screen.findByText(
				"There's no account with this email. Create an account, or check the spelling."
			)
		).toBeVisible();
		expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute(
			"href",
			"/sign-up"
		);
		expect(screen.queryByRole("heading", { name: "Check your email" })).toBeNull();
	});

	it("should show the error and keep the form when the server refuses", async () => {
		server.use(http.post(signInLinkUrl, () => HttpResponse.json({}, { status: 429 })));
		const { user } = renderWithProviders(<SignInLinkForm />);

		await user.type(screen.getByLabelText("Email"), "amina@example.com");
		await user.click(screen.getByRole("button", { name: /send sign-in link/i }));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Too many attempts. Wait a minute and try again."
		);
		expect(screen.getByLabelText("Email")).toBeVisible();
	});
});
