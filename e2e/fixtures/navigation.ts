import type { Page } from "@playwright/test";

/**
 * Waits until the current document has finished loading and React has
 * hydrated every form on it. Typing into a form before then is lost: React
 * resets the controlled inputs when it hydrates, or a submit becomes a plain
 * browser submit that reloads the page.
 *
 * Call it after a redirect the browser makes itself. A signed-out visit to a
 * host page (such as /events) is redirected by `requireHost()` inside a
 * Suspense boundary, so the /events document loads first and then navigates
 * to /sign-in. `toHaveURL(/sign-in/)` passes as soon as that navigation
 * starts, while the sign-in form is still server HTML.
 */
export async function waitForHydratedForms(page: Page): Promise<void> {
	await page.waitForFunction(
		() =>
			// Streamed content is all in place once the document has loaded, so an
			// empty form list then really means the page has no forms.
			document.readyState === "complete" &&
			Array.from(document.forms).every(form =>
				// React stores a form's props on the element once it has hydrated it.
				Object.keys(form).some(key => key.startsWith("__reactProps"))
			)
	);
}

/** Opens a page and waits until React has hydrated every form on it. */
export async function openPage(page: Page, url: string): Promise<void> {
	await page.goto(url);
	await waitForHydratedForms(page);
}
