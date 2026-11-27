import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { SignUpForm } from "@/features/auth/components/sign-up-form";

import { routerMock } from "../../../../test/mocks/next-navigation";
import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";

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
	it("should show an error on each field when it is submitted empty", async () => {
		const { user } = renderWithProviders(<SignUpForm />);

		await user.click(screen.getByRole("button", { name: /create account/i }));

		expect(await screen.findByText("Enter your name")).toBeVisible();
		expect(screen.getByText("Enter your email")).toBeVisible();
		expect(screen.getByText("Use at least 8 characters")).toBeVisible();
	});

	it("should send the name, email and password and go to the events list when sign-up succeeds", async () => {
		let body: unknown;
		server.use(
			http.post(signUpUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json({ token: "t", user: { id: "1" } });
			})
		);
		const { user } = renderWithProviders(<SignUpForm />);

		await fillIn(user, { name: "Amina", email: "amina@example.com", password: "password123" });
		await user.click(screen.getByRole("button", { name: /create account/i }));

		await expect.poll(() => routerMock.push.mock.calls).toEqual([["/events"]]);
		expect(body).toMatchObject({
			name: "Amina",
			email: "amina@example.com",
			password: "password123"
		});
	});

	it("should show the error under the email field when the email is already registered", async () => {
		server.use(
			http.post(signUpUrl, () =>
				HttpResponse.json({ code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" }, { status: 422 })
			)
		);
		const { user } = renderWithProviders(<SignUpForm />);

		await fillIn(user, { name: "Amina", email: "amina@example.com", password: "password123" });
		await user.click(screen.getByRole("button", { name: /create account/i }));

		expect(
			await screen.findByText("An account with this email already exists. Sign in instead.")
		).toBeVisible();
		expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
		expect(routerMock.push).not.toHaveBeenCalled();
	});
});
