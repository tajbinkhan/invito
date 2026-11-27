import { buildEventDetails } from "../test/factories/event-details.factory";
import { expect, test } from "@playwright/test";

import { createDraftEventFor, deleteEvents, guestCodeOf } from "./fixtures/db";

// Runs signed in as the E2E host (storageState from the setup project). The
// guest opens their link in a separate, signed-out browser context.

const createdEvents: string[] = [];

test.afterAll(async () => {
	await deleteEvents(createdEvents);
});

/** A date a month from now, as YYYY-MM-DD, so the event is always in the future. */
function dateInAMonth(): string {
	const date = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
	return date.toISOString().slice(0, 10);
}

test("a guest RSVPs attending with 2 and the host sees it on the guest list", async ({
	page,
	browser
}) => {
	const email = process.env.E2E_HOST_EMAIL ?? "";
	const title = `E2E Walima ${Date.now()}`;
	const eventId = await createDraftEventFor(
		email,
		buildEventDetails({ language: "en", title, date: dateInAMonth(), defaultSeatLimit: 3 })
	);
	createdEvents.push(eventId);

	// The host publishes the event and adds a guest.
	await page.goto(`/events/${eventId}`);
	await page.getByRole("button", { name: "Publish", exact: true }).click();
	await page.getByRole("button", { name: "Publish event" }).click();
	await expect(page.getByRole("button", { name: "Publish", exact: true })).toBeHidden();
	await page.getByLabel("Guest's name").fill("Selina Haque");
	await page.getByRole("button", { name: "Add guest" }).click();
	await expect(page.getByRole("cell", { name: "Selina Haque" })).toBeVisible();

	// The guest opens their link, signed out, and RSVPs attending with 2.
	const code = await guestCodeOf(eventId, "Selina Haque");
	const guestContext = await browser.newContext({ storageState: { cookies: [], origins: [] } });
	const guestPage = await guestContext.newPage();
	await guestPage.goto(`/i/${code}`);
	// The page opens sealed in an envelope; Skip goes straight to the card and panel.
	await guestPage.getByRole("button", { name: "Skip" }).click();
	await expect(guestPage.getByText("Selina Haque").first()).toBeVisible();
	await guestPage.getByRole("button", { name: "RSVP" }).click();
	const rsvp = guestPage.getByRole("tabpanel", { name: "RSVP" });
	await rsvp.getByRole("radio", { name: "Yes, I'll come" }).click();
	await rsvp.getByRole("button", { name: "One more" }).click();
	await expect(rsvp.getByLabel("How many people, you included?")).toHaveText("2");
	await rsvp.getByRole("button", { name: "Send answer" }).click();
	await expect(rsvp.getByText("Thank you! We have your answer.")).toBeVisible();
	await expect(rsvp.getByText("Coming, 2 people")).toBeVisible();
	await guestContext.close();

	// The host sees the answer and the totals.
	await page.reload();
	const row = page.getByRole("row").filter({ hasText: "Selina Haque" });
	await expect(row.getByText("Coming, 2")).toBeVisible();
	await expect(page.getByText("1 guest, 2 people")).toBeVisible();
});
