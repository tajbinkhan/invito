import { expect, test } from "@playwright/test";

import { deleteUsersByEmail } from "./fixtures/db";
import { waitForEmailLink } from "./fixtures/emails";
import { openPage, waitForHydratedForms } from "./fixtures/navigation";

// This test makes and deletes its own account, never the shared E2E host. It
// starts signed out. The dev server writes auth emails to a file
// (fixtures/emails.ts).
test.use({ storageState: { cookies: [], origins: [] } });

const createdEmails: string[] = [];

// The test deletes its account through the page. This removes it if the test
// stopped before that.
test.afterAll(async () => {
	await deleteUsersByEmail(createdEmails);
});

test.describe("account settings", () => {
	test("should rename the host, change their email and then delete the account", async ({
		page
	}) => {
		const id = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
		const email = `e2e-account-${id}@example.test`;
		const newEmail = `e2e-account-new-${id}@example.test`;
		const password = `pw-${crypto.randomUUID()}`;
		createdEmails.push(email, newEmail);

		await openPage(page, "/sign-up");
		await page.getByLabel("Name", { exact: true }).fill("Amina Rahman");
		await page.getByRole("textbox", { name: "Email" }).fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Create account" }).click();
		await expect(page).toHaveURL(/\/check-email$/);
		// The verify link signs the new host in.
		await openPage(page, await waitForEmailLink(email, "verify-email"));
		await expect(page.getByRole("heading", { name: "Your email is verified" })).toBeVisible();

		await openPage(page, "/events");
		await page.getByRole("button", { name: "Account menu for Amina Rahman" }).click();
		await page.getByRole("menuitem", { name: "Account settings" }).click();
		await expect(page).toHaveURL(/\/account$/);
		await expect(page.getByRole("heading", { name: "Account settings", level: 1 })).toBeVisible();
		await expect(page.getByText(email, { exact: true })).toBeVisible();

		await page.getByLabel("Name", { exact: true }).fill("Amina Begum");
		await page.getByRole("button", { name: "Save name" }).click();
		await expect(page.getByText("Name saved.")).toBeVisible();
		await expect(page.getByRole("button", { name: "Account menu for Amina Begum" })).toBeVisible();

		// The current address confirms first, then the new address finishes the change.
		await page.getByLabel("New email").fill(newEmail);
		await page.getByRole("button", { name: "Change email" }).click();
		await expect(page.getByText(`We sent a link to ${email}.`, { exact: false })).toBeVisible();
		await openPage(page, await waitForEmailLink(email, "confirm-email-change"));
		await expect(page.getByRole("heading", { name: "Check your new inbox" })).toBeVisible();
		await openPage(page, await waitForEmailLink(newEmail, "verify-new-email"));
		await expect(page.getByRole("heading", { name: "Your email is changed" })).toBeVisible();
		await page.getByRole("link", { name: "Go to account settings" }).click();
		await expect(page).toHaveURL(/\/account$/);
		await expect(page.getByText(newEmail, { exact: true })).toBeVisible();

		await page.getByRole("button", { name: "Delete account" }).click();
		const dialog = page.getByRole("alertdialog", { name: "Delete your account?" });
		await dialog.getByLabel("Your email").fill(newEmail);
		await dialog.getByLabel("Password").fill(password);
		await dialog.getByRole("button", { name: "Delete account" }).click();

		await expect(page).toHaveURL(/\/$/);
		await openPage(page, "/events");
		await expect(page).toHaveURL(/\/sign-in$/);
		await waitForHydratedForms(page);
		await page.getByRole("textbox", { name: "Email" }).fill(newEmail);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Sign in", exact: true }).click();
		await expect(page.getByText("That email and password don't match an account.")).toBeVisible();
	});
});
