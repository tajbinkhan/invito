import { type Page, expect, test } from "@playwright/test";

import { deleteUsersByEmail } from "./fixtures/db";
import { waitForEmailLink } from "./fixtures/emails";
import { openPage, waitForHydratedForms } from "./fixtures/navigation";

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

// Opens an emailed sign-in link in the page's cookie jar and returns where it
// redirects. Better Auth builds that redirect from BETTER_AUTH_URL, which may
// name another port than the one Playwright serves, so read it, don't follow it.
async function openSignInLink(page: Page, link: string): Promise<string> {
	const response = await page.request.get(link, { maxRedirects: 0 });
	expect(response.status()).toBe(302);
	const { pathname, search } = new URL(response.headers().location ?? "");
	return `${pathname}${search}`;
}

test.describe("host sign-in", () => {
	test("should redirect to sign-in when nobody is signed in", async ({ page }) => {
		await openPage(page, "/events");

		await expect(page).toHaveURL(/\/sign-in$/);
		await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
	});

	test("should sign up, verify the email, sign out and sign in again", async ({ page }) => {
		const { email, password } = newAccount();

		await openPage(page, "/");
		// Base UI gives a Button rendered as a Link the role "button".
		await page.getByRole("button", { name: "Create an account" }).click();
		await page.getByLabel("Name", { exact: true }).fill("Amina Rahman");
		await page.getByRole("textbox", { name: "Email" }).fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Create account" }).click();

		await expect(page).toHaveURL(/\/check-email$/);
		await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

		await openPage(page, "/sign-in");
		await page.getByRole("textbox", { name: "Email" }).fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Sign in", exact: true }).click();
		await expect(
			page.getByText("Verify your email before you sign in. We sent you a new link.")
		).toBeVisible();

		await openPage(page, await waitForEmailLink(email, "verify-email"));
		await expect(page.getByRole("heading", { name: "Your email is verified" })).toBeVisible();
		// The verify link signs the host in, and the proxy sends a signed-in
		// host away from /sign-in, so sign out by dropping the cookies.
		await page.context().clearCookies();

		await openPage(page, "/sign-in");
		await page.getByRole("textbox", { name: "Email" }).fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Sign in", exact: true }).click();
		await expect(page).toHaveURL(/\/events$/);
		await expect(page.getByRole("heading", { name: "No events yet" })).toBeVisible();

		await page.getByRole("button", { name: /^Account menu for / }).click();
		await page.getByRole("menuitem", { name: "Sign out" }).click();
		await expect(page).toHaveURL(/\/$/);
		await openPage(page, "/events");
		await expect(page).toHaveURL(/\/sign-in$/);
		await waitForHydratedForms(page);

		await page.getByRole("textbox", { name: "Email" }).fill(email);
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

		await openPage(page, "/sign-up");
		await page.getByLabel("Name", { exact: true }).fill("Amina Rahman");
		await page.getByRole("textbox", { name: "Email" }).fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Create account" }).click();
		await expect(page).toHaveURL(/\/check-email$/);
		await openPage(page, await waitForEmailLink(email, "verify-email"));
		await expect(page.getByRole("heading", { name: "Your email is verified" })).toBeVisible();
		// The verify link signs the host in, and the proxy sends a signed-in
		// host away from /sign-in, so sign out by dropping the cookies.
		await page.context().clearCookies();

		await openPage(page, "/sign-in");
		await page.getByRole("link", { name: "Forgot your password?" }).click();
		await expect(page).toHaveURL(/\/forgot-password$/);
		await page.getByRole("textbox", { name: "Email" }).fill(email);
		await page.getByRole("button", { name: "Send reset link" }).click();
		await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

		await openPage(page, await waitForEmailLink(email, "reset-password"));
		await expect(page.getByRole("heading", { name: "Choose a new password" })).toBeVisible();
		await page.getByLabel("New password", { exact: true }).fill(newPassword);
		await page.getByLabel("Confirm new password").fill(newPassword);
		await page.getByRole("button", { name: "Set new password" }).click();
		await expect(page.getByRole("heading", { name: "Your password is changed" })).toBeVisible();

		await openPage(page, "/sign-in");
		await page.getByRole("textbox", { name: "Email" }).fill(email);
		await page.getByLabel("Password").fill(newPassword);
		await page.getByRole("button", { name: "Sign in", exact: true }).click();
		await expect(page).toHaveURL(/\/events$/);
	});

	test("should sign in from an emailed sign-in link and refuse the link a second time", async ({
		page
	}) => {
		const { email, password } = newAccount();

		await openPage(page, "/sign-up");
		await page.getByLabel("Name", { exact: true }).fill("Amina Rahman");
		await page.getByRole("textbox", { name: "Email" }).fill(email);
		await page.getByLabel("Password").fill(password);
		await page.getByRole("button", { name: "Create account" }).click();
		await expect(page).toHaveURL(/\/check-email$/);
		await openPage(page, await waitForEmailLink(email, "verify-email"));
		await expect(page.getByRole("heading", { name: "Your email is verified" })).toBeVisible();
		await page.context().clearCookies();

		await openPage(page, "/sign-in");
		await page.getByRole("link", { name: "Email me a sign-in link instead" }).click();
		await expect(page).toHaveURL(/\/sign-in-link$/);
		await page.getByRole("textbox", { name: "Email" }).fill(email);
		await page.getByRole("button", { name: "Send sign-in link" }).click();
		await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

		const link = await waitForEmailLink(email, "sign-in-link");
		expect(await openSignInLink(page, link)).toBe("/events");
		await openPage(page, "/events");
		await page.getByRole("button", { name: /^Account menu for / }).click();
		await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();

		await page.context().clearCookies();
		const again = await openSignInLink(page, link);
		expect(again).toBe("/sign-in-link?error=INVALID_TOKEN");
		await openPage(page, again);
		await expect(
			page.getByRole("heading", { name: "This sign-in link is not valid" })
		).toBeVisible();
	});

	test("should say a reset link is not valid when it has no token", async ({ page }) => {
		await openPage(page, "/reset-password?error=INVALID_TOKEN");

		await expect(page.getByRole("heading", { name: "This reset link is not valid" })).toBeVisible();
		await expect(page.getByRole("link", { name: "Ask for a new link" })).toBeVisible();
	});
});
