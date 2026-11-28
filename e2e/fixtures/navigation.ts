import type { Page } from "@playwright/test";

/**
 * Opens a page and waits until React has hydrated every form on it. Typing into
 * a form before then and pressing submit sends a plain browser submit, which
 * reloads the page and loses what the test typed. This happens most after a
 * server redirect (the proxy sends signed-out visitors to /sign-in).
 */
export async function openPage(page: Page, url: string): Promise<void> {
	await page.goto(url);
	await page.waitForFunction(() =>
		Array.from(document.forms).every(form =>
			// React stores a form's props on the element once it has hydrated it.
			Object.keys(form).some(key => key.startsWith("__reactProps"))
		)
	);
}
