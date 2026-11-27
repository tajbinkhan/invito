import { expect, test } from "@playwright/test";

import { deleteUsersByEmail, markEmailVerified } from "./fixtures/db";

// These tests start signed out and make their own account.
test.use({ storageState: { cookies: [], origins: [] } });

const createdEmails: string[] = [];

test.afterAll(async () => {
	await deleteUsersByEmail(createdEmails);
});

test.describe("host sign-in", () => {
	test("should redirect to sign-in when nobody is signed in", async ({ page }) => {
		await page.goto("/events");

		await expect(page).toHaveURL(/\/sign-in$/);
		await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
	});

	test("should sign up, verify the email, sign out and sign in again", async ({ page }) => {
		// The dev server really sends the verification emails through Resend.
		// delivered@resend.dev is Resend's test inbox, so nothing bounces.
		const email = `delivered+e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@resend.dev`;
		const password = `pw-${crypto.randomUUID()}`;
		createdEmails.push(email);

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

		// Stands in for opening the link in the email (covered in create-auth.test.ts).
		await markEmailVerified(email);

		await page.getByRole("button", { name: "Sign in", exact: true }).click();
		await expect(page).toHaveURL(/\/events$/);
		await expect(page.getByRole("heading", { name: "No events yet" })).toBeVisible();

		await page.getByRole("button", { name: "Sign out" }).click();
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
		await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
	});

	test("should show the reset form from the sign-in page", async ({ page }) => {
		await page.goto("/sign-in");
		await page.getByRole("link", { name: "Forgot your password?" }).click();

		await expect(page).toHaveURL(/\/forgot-password$/);
		await expect(page.getByRole("heading", { name: "Forgot your password?" })).toBeVisible();
	});

	test("should say a reset link is not valid when it has no token", async ({ page }) => {
		await page.goto("/reset-password?error=INVALID_TOKEN");

		await expect(page.getByRole("heading", { name: "This reset link is not valid" })).toBeVisible();
		await expect(page.getByRole("link", { name: "Ask for a new link" })).toBeVisible();
	});
});
