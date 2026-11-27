import { expect, test } from "@playwright/test";

import { deleteUsersByEmail } from "./fixtures/db";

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

	test("should sign up, sign out and sign in again with email and password", async ({ page }) => {
		const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.test`;
		const password = `pw-${crypto.randomUUID()}`;
		createdEmails.push(email);

		await page.goto("/");
		await page.getByRole("link", { name: "Create an account" }).click();
		await page.getByLabel("Name").fill("Amina Rahman");
		await page.getByLabel("Email").fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Create account" }).click();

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
});
