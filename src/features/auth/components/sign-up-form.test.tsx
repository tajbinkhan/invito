import { routerMock } from "../../../../test/mocks/next-navigation";
import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { SignUpForm } from "@/features/auth/components/sign-up-form";

const signUpUrl = "*/api/auth/sign-up/email";

async function fillIn(
	user: ReturnType<typeof renderWithProviders>["user"],
	values: { name: string; email: string; password: string }
) {
	await user.type(screen.getByLabelText("Name"), values.name);
	await user.type(screen.getByLabelText("Email"), values.email);
	await user.type(screen.getByLabelText("Password"), values.password);
}

describe("SignUpForm", () => {
	it("should link to the terms of service and privacy policy when it renders", () => {
		renderWithProviders(<SignUpForm />);

		expect(screen.getByRole("link", { name: "terms of service" })).toHaveAttribute(
			"href",
			"/terms"
		);
		expect(screen.getByRole("link", { name: "privacy policy" })).toHaveAttribute(
			"href",
			"/privacy"
		);
	});

	it("should show an error on each field when it is submitted empty", async () => {
		const { user } = renderWithProviders(<SignUpForm />);

		await user.click(screen.getByRole("button", { name: /create account/i }));

		expect(await screen.findByText("Enter your name")).toBeVisible();
		expect(screen.getByText("Enter your email")).toBeVisible();
		expect(screen.getByText("Use at least 8 characters")).toBeVisible();
	});

	it("should send the name, email and password and go to the check-your-email page when sign-up succeeds", async () => {
		let body: unknown;
		server.use(
			http.post(signUpUrl, async ({ request }) => {
				body = await request.json();
				// With email verification on, sign-up returns no session token.
				return HttpResponse.json({ token: null, user: { id: "1" } });
			})
		);
		const { user } = renderWithProviders(<SignUpForm />);

		await fillIn(user, { name: "Amina", email: "amina@example.com", password: "password123" });
		await user.click(screen.getByRole("button", { name: /create account/i }));

		await expect.poll(() => routerMock.push.mock.calls).toEqual([["/check-email"]]);
		expect(body).toEqual({
			name: "Amina",
			email: "amina@example.com",
			password: "password123"
		});
	});

	it("should show the error under the password field when the server rejects the password", async () => {
		server.use(
			http.post(signUpUrl, () => HttpResponse.json({ code: "PASSWORD_TOO_SHORT" }, { status: 400 }))
		);
		const { user } = renderWithProviders(<SignUpForm />);

		await fillIn(user, { name: "Amina", email: "amina@example.com", password: "password123" });
		await user.click(screen.getByRole("button", { name: /create account/i }));

		expect(await screen.findByText("Use at least 8 characters")).toBeVisible();
		expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "true");
		expect(routerMock.push).not.toHaveBeenCalled();
	});
});
