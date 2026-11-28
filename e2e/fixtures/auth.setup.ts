import { expect, test as setup } from "@playwright/test";

import { ensureVerifiedHost } from "./db";
import { openPage } from "./navigation";

export const hostStorageState = "e2e/.auth/host.json";

// Signs the shared E2E host in once and saves the session for tests that run
// signed in. The account comes from E2E_HOST_EMAIL and E2E_HOST_PASSWORD. It is
// created on the first run straight in the database, already verified, because
// email sign-in needs a verified address and E2E cannot open the email.
setup("sign in as the E2E host", async ({ page }) => {
	const email = process.env.E2E_HOST_EMAIL;
	const password = process.env.E2E_HOST_PASSWORD;
	if (!email || !password) {
		throw new Error("Set E2E_HOST_EMAIL and E2E_HOST_PASSWORD in .env.local to run E2E tests.");
	}

	await ensureVerifiedHost({ name: "E2E Host", email, password });

	await openPage(page, "/sign-in");
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password").fill(password);
	await page.getByRole("button", { name: "Sign in", exact: true }).click();
	await expect(page.getByRole("heading", { name: "Your events" })).toBeVisible();

	await page.context().storageState({ path: hostStorageState });
});
