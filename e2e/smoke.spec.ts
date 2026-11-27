import { expect, test } from "@playwright/test";

test.describe("home page", () => {
	test("should render a heading when the dev server is running", async ({ page }) => {
		await page.goto("/");

		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
	});
});
