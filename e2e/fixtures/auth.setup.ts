import { expect, test as setup } from "@playwright/test";

export const hostStorageState = "e2e/.auth/host.json";

// Signs the shared E2E host in once and saves the session for tests that run
// signed in. The account comes from E2E_HOST_EMAIL and E2E_HOST_PASSWORD and
// is created on the first run.
setup("sign in as the E2E host", async ({ page, request, baseURL }) => {
	const email = process.env.E2E_HOST_EMAIL;
	const password = process.env.E2E_HOST_PASSWORD;
	if (!email || !password) {
		throw new Error("Set E2E_HOST_EMAIL and E2E_HOST_PASSWORD in .env.local to run E2E tests.");
	}

	const signUp = await request.post("/api/auth/sign-up/email", {
		data: { name: "E2E Host", email, password },
		headers: { origin: baseURL ?? "" }
	});
	// 422 means the account already exists from an earlier run.
	expect([200, 422]).toContain(signUp.status());

	await page.goto("/sign-in");
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password").fill(password);
	await page.getByRole("button", { name: "Sign in", exact: true }).click();
	await expect(page.getByRole("heading", { name: "Your events" })).toBeVisible();

	await page.context().storageState({ path: hostStorageState });
});
