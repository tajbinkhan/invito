import { expect, test } from "@playwright/test";

import { deleteUsersByEmail } from "./fixtures/db";
import { waitForEmailLink } from "./fixtures/emails";

// These tests start signed out and make their own account. The dev server
// writes auth emails to a file instead of sending them (fixtures/emails.ts).
test.use({ storageState: { cookies: [], origins: [] } });

const createdEmails: string[] = [];

test.afterAll(async () => {
	await deleteUsersByEmail(createdEmails);
});

function newAccount() {
	const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.test`;
	createdEmails.push(email);
	return { email, password: `pw-${crypto.randomUUID()}` };
}

test.describe("host sign-in", () => {
	test("should redirect to sign-in when nobody is signed in", async ({ page }) => {
		await page.goto("/events");

		await expect(page).toHaveURL(/\/sign-in$/);
		await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
	});

	test("should sign up, verify the email, sign out and sign in again", async ({ page }) => {
		const { email, password } = newAccount();

		await page.goto("/");
		// Base UI gives a Button rendered as a Link the role "button".
		await page.getByRole("button", { name: "Create an account" }).click();
		await page.getByLabel("Name").fill("Amina Rahman");
		await page.getByLabel("Email").fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Create account" }).click();

		await expect(page).toHaveURL(/\/check-email$/);
		await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

		await page.goto("/sign-in");
		await page.getByLabel("Email").fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Sign in", exact: true }).click();
		await expect(
			page.getByText("Verify your email before you sign in. We sent you a new link.")
		).toBeVisible();

		await page.goto(await waitForEmailLink(email, "verify-email"));
		await expect(page.getByRole("heading", { name: "Your email is verified" })).toBeVisible();

		await page.goto("/sign-in");
		await page.getByLabel("Email").fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Sign in", exact: true }).click();
		await expect(page).toHaveURL(/\/events$/);
		await expect(page.getByRole("heading", { name: "No events yet" })).toBeVisible();

		await page.getByRole("button", { name: /^Account menu for / }).click();
		await page.getByRole("menuitem", { name: "Sign out" }).click();
		await expect(page).toHaveURL(/\/$/);
		await page.goto("/events");
		await expect(page).toHaveURL(/\/sign-in$/);

		await page.getByLabel("Email").fill(email);
		await page.getByLabel("Password").fill("not-the-password");
		await page.getByRole("button", { name: "Sign in", exact: true }).click();
		await expect(page.getByText("That email and password don't match an account.")).toBeVisible();

		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Sign in", exact: true }).click();
		await expect(page).toHaveURL(/\/events$/);
		await page.getByRole("button", { name: /^Account menu for / }).click();
		await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
	});

	test("should reset a forgotten password from the emailed link", async ({ page }) => {
		const { email, password } = newAccount();
		const newPassword = `pw-${crypto.randomUUID()}`;

		await page.goto("/sign-up");
		await page.getByLabel("Name").fill("Amina Rahman");
		await page.getByLabel("Email").fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Create account" }).click();
		await expect(page).toHaveURL(/\/check-email$/);
		await page.goto(await waitForEmailLink(email, "verify-email"));
		await expect(page.getByRole("heading", { name: "Your email is verified" })).toBeVisible();

		await page.goto("/sign-in");
		await page.getByRole("link", { name: "Forgot your password?" }).click();
		await expect(page).toHaveURL(/\/forgot-password$/);
		await page.getByLabel("Email").fill(email);
		await page.getByRole("button", { name: "Send reset link" }).click();
		await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

		await page.goto(await waitForEmailLink(email, "reset-password"));
		await expect(page.getByRole("heading", { name: "Choose a new password" })).toBeVisible();
		await page.getByLabel("New password", { exact: true }).fill(newPassword);
		await page.getByLabel("Confirm new password").fill(newPassword);
		await page.getByRole("button", { name: "Set new password" }).click();
		await expect(page.getByRole("heading", { name: "Your password is changed" })).toBeVisible();

		await page.goto("/sign-in");
		await page.getByLabel("Email").fill(email);
		await page.getByLabel("Password").fill(newPassword);
		await page.getByRole("button", { name: "Sign in", exact: true }).click();
		await expect(page).toHaveURL(/\/events$/);
	});

	test("should say a reset link is not valid when it has no token", async ({ page }) => {
		await page.goto("/reset-password?error=INVALID_TOKEN");

		await expect(page.getByRole("heading", { name: "This reset link is not valid" })).toBeVisible();
		await expect(page.getByRole("link", { name: "Ask for a new link" })).toBeVisible();
	});
});
