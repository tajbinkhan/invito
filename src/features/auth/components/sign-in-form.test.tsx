import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { SignInForm } from "@/features/auth/components/sign-in-form";

import { routerMock } from "../../../../test/mocks/next-navigation";
import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";

const signInUrl = "*/api/auth/sign-in/email";

describe("SignInForm", () => {
	it("should show an error on each field when it is submitted empty", async () => {
		const { user } = renderWithProviders(<SignInForm />);

		await user.click(screen.getByRole("button", { name: /^sign in$/i }));

		expect(await screen.findByText("Enter your email")).toBeVisible();
		expect(screen.getByText("Enter your password")).toBeVisible();
		expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "true");
	});

	it("should show a field error when the email is not valid", async () => {
		const { user } = renderWithProviders(<SignInForm />);

		await user.type(screen.getByLabelText("Email"), "amina");
		await user.type(screen.getByLabelText("Password"), "password123");
		await user.click(screen.getByRole("button", { name: /^sign in$/i }));

		expect(await screen.findByText("Enter a valid email")).toBeVisible();
		expect(screen.queryByText("Enter your password")).not.toBeInTheDocument();
	});

	it("should send the trimmed email and go to the events list when sign-in succeeds", async () => {
		let body: unknown;
		server.use(
			http.post(signInUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json({ redirect: false, token: "t", user: { id: "1" } });
			})
		);
		const { user } = renderWithProviders(<SignInForm />);

		await user.type(screen.getByLabelText("Email"), " amina@example.com ");
		await user.type(screen.getByLabelText("Password"), "password123");
		await user.click(screen.getByRole("button", { name: /^sign in$/i }));

		await expect.poll(() => routerMock.push.mock.calls).toEqual([["/events"]]);
		expect(body).toMatchObject({ email: "amina@example.com", password: "password123" });
	});

	it("should show the server's error when the email and password don't match", async () => {
		server.use(
			http.post(signInUrl, () =>
				HttpResponse.json(
					{ code: "INVALID_EMAIL_OR_PASSWORD", message: "Invalid email or password" },
					{ status: 401 }
				)
			)
		);
		const { user } = renderWithProviders(<SignInForm />);

		await user.type(screen.getByLabelText("Email"), "amina@example.com");
		await user.type(screen.getByLabelText("Password"), "wrong-password");
		await user.click(screen.getByRole("button", { name: /^sign in$/i }));

		expect(await screen.findByRole("alert")).toHaveTextContent(
			"That email and password don't match an account."
		);
		expect(routerMock.push).not.toHaveBeenCalled();
	});

	it("should disable the button while signing in", async () => {
		let release: () => void = () => {};
		server.use(
			http.post(signInUrl, async () => {
				await new Promise<void>(resolve => {
					release = resolve;
				});
				return HttpResponse.json({ redirect: false, token: "t", user: { id: "1" } });
			})
		);
		const { user } = renderWithProviders(<SignInForm />);

		await user.type(screen.getByLabelText("Email"), "amina@example.com");
		await user.type(screen.getByLabelText("Password"), "password123");
		await user.click(screen.getByRole("button", { name: /^sign in$/i }));

		expect(await screen.findByRole("button", { name: /sign in/i, busy: true })).toBeDisabled();

		// Let the request finish so it does not outlive the test.
		release();
		await expect.poll(() => routerMock.push.mock.calls.length).toBe(1);
	});
});
