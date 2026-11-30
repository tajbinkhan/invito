import { type Page, expect, test } from "@playwright/test";

import { deleteEvents } from "./fixtures/db";
import { openPage, waitForHydratedForms } from "./fixtures/navigation";

// Runs signed in as the E2E host (storageState from the setup project). The
// host makes the event through the app's own screens; the guest opens the
// copied link in a separate, signed-out browser context.

const createdEvents: string[] = [];

test.afterAll(async () => {
	await deleteEvents(createdEvents);
});

/** A date a month from now, as YYYY-MM-DD, so the event is always in the future. */
function dateInAMonth(): string {
	const date = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
	return date.toISOString().slice(0, 10);
}

test("the host creates, publishes and shares an invitation, and the guest RSVPs", async ({
	page,
	context,
	browser
}) => {
	const title = `E2E Walima ${Date.now()}`;
	let link = "";

	await test.step("the host creates the event in the create flow", async () => {
		await openPage(page, "/events/new");
		await page.getByRole("radio", { name: /^Walima/ }).check();
		await page.getByRole("radio", { name: /^English/ }).check();
		await page.getByRole("button", { name: "Continue" }).click();

		await page.getByRole("radio", { name: "Green arch" }).check();
		await page.getByRole("button", { name: "Continue" }).click();

		await page.getByLabel("Title", { exact: true }).fill(title);
		await page.getByLabel("Groom's name").fill("Rafi Ahmed");
		await page.getByLabel("Bride's name").fill("Nadia Islam");
		await page.getByRole("button", { name: "Continue" }).click();

		await page.getByLabel("Date", { exact: true }).fill(dateInAMonth());
		await page.getByLabel("Start time").fill("13:30");
		await page.getByLabel("Venue name").fill("Shapla Convention Hall");
		await page.getByLabel("Address").fill("House 12, Road 4, Dhaka");
		await page.getByRole("button", { name: "Continue" }).click();

		await page.getByLabel("Inviter's name").fill("Karim Ahmed");
		await page.getByRole("button", { name: "Continue" }).click();

		await page.getByRole("button", { name: "Save draft" }).click();

		await expect(page).toHaveURL(/\/events\/[0-9a-f-]{36}$/);
		createdEvents.push(new URL(page.url()).pathname.split("/").at(-1) ?? "");
		await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
	});

	await test.step("the host publishes it", async () => {
		await page.getByRole("button", { name: "Publish", exact: true }).click();
		await page.getByRole("button", { name: "Publish event" }).click();
		await expect(page.getByRole("button", { name: "Publish", exact: true })).toBeHidden();
		await expect(page.getByText("Published", { exact: true })).toBeVisible();
	});

	await test.step("the host adds a guest and copies their link", async () => {
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		await page.getByRole("tab", { name: "Guests" }).click();
		await page.getByRole("button", { name: "Add guests" }).click();
		await page.getByLabel("Guest's name").fill("Selina Haque");
		await page.getByRole("button", { name: "Add guest", exact: true }).click();
		await expect(page.getByText("Added 1 guest.")).toBeVisible();
		await page.getByRole("button", { name: "Done" }).click();
		await expect(page.getByRole("cell", { name: /^Selina Haque/ })).toBeVisible();

		await page.getByRole("button", { name: "Copy link for Selina Haque" }).click();
		link = await page.evaluate(() => navigator.clipboard.readText());
		expect(link).toMatch(/\/i\/[A-Za-z0-9_-]{22}$/);
	});

	await test.step("the guest opens the envelope and RSVPs attending with 2", async () => {
		const guestContext = await browser.newContext({ storageState: { cookies: [], origins: [] } });
		const guestPage = await guestContext.newPage();
		// The link starts with BETTER_AUTH_URL; open its path on the server under test.
		await guestPage.goto(new URL(link).pathname);

		await guestPage.getByRole("button", { name: "Open the invite" }).click();
		await expect(guestPage.getByRole("region", { name: "Your invitation" })).toBeHidden();
		await expect(guestPage.getByRole("button", { name: "Show details" })).toBeVisible();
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
	});

	await test.step("the host sees the answer on the guest list", async () => {
		await page.reload();
		await page.getByRole("tab", { name: "Guests" }).click();
		const row = page.getByRole("row").filter({ hasText: "Selina Haque" });
		await expect(row.getByText("Coming, 2")).toBeVisible();
		await expect(page.getByText("2 people from 1 guest")).toBeVisible();
	});

	await test.step("the signed-in host opens the event link and sees a preview with RSVP off", async () => {
		await page.getByRole("switch", { name: "Event link" }).click();
		await expect(page.getByRole("button", { name: "Copy event link" })).toBeVisible();
		await page.getByRole("button", { name: "Copy event link" }).click();
		const eventLink = await page.evaluate(() => navigator.clipboard.readText());
		expect(eventLink).toMatch(/\/e\/[A-Za-z0-9_-]{22}$/);

		await openPage(page, new URL(eventLink).pathname);
		await page.getByRole("button", { name: "Open the invite" }).click();
		await expect(page.getByText("Preview", { exact: true })).toBeVisible();
		await page.getByRole("button", { name: "RSVP" }).click();
		const rsvp = page.getByRole("tabpanel", { name: "RSVP" });
		await expect(rsvp.getByText("RSVPs are off in a preview.")).toBeVisible();
		await expect(rsvp.getByRole("button", { name: "Send answer" })).toBeDisabled();
	});
});

/** Creates and publishes an English walima in Green arch, and stays on its page. */
async function createPublishedEvent(page: Page, title: string): Promise<void> {
	await openPage(page, "/events/new");
	await page.getByRole("radio", { name: /^Walima/ }).check();
	await page.getByRole("radio", { name: /^English/ }).check();
	await page.getByRole("button", { name: "Continue" }).click();
	await page.getByRole("radio", { name: "Green arch" }).check();
	await page.getByRole("button", { name: "Continue" }).click();
	await page.getByLabel("Title", { exact: true }).fill(title);
	await page.getByLabel("Groom's name").fill("Rafi Ahmed");
	await page.getByLabel("Bride's name").fill("Nadia Islam");
	await page.getByRole("button", { name: "Continue" }).click();
	await page.getByLabel("Date", { exact: true }).fill(dateInAMonth());
	await page.getByLabel("Start time").fill("13:30");
	await page.getByLabel("Venue name").fill("Shapla Convention Hall");
	await page.getByLabel("Address").fill("House 12, Road 4, Dhaka");
	await page.getByRole("button", { name: "Continue" }).click();
	await page.getByLabel("Inviter's name").fill("Karim Ahmed");
	await page.getByRole("button", { name: "Continue" }).click();
	await page.getByRole("button", { name: "Save draft" }).click();

	await expect(page).toHaveURL(/\/events\/[0-9a-f-]{36}$/);
	createdEvents.push(new URL(page.url()).pathname.split("/").at(-1) ?? "");
	await page.getByRole("button", { name: "Publish", exact: true }).click();
	await page.getByRole("button", { name: "Publish event" }).click();
	await expect(page.getByText("Published", { exact: true })).toBeVisible();
}

test("a visitor joins through the event link and comes back to their own invitation", async ({
	page,
	context,
	browser
}) => {
	let eventLink = "";
	let invitationPath = "";

	await test.step("the host turns the event link on and copies it", async () => {
		await createPublishedEvent(page, `E2E Event link ${Date.now()}`);
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
		await page.getByRole("tab", { name: "Guests" }).click();
		await page.getByRole("switch", { name: "Event link" }).click();
		await page.getByRole("button", { name: "Copy event link" }).click();
		// The link starts with BETTER_AUTH_URL; keep its path for the server under test.
		eventLink = new URL(await page.evaluate(() => navigator.clipboard.readText())).pathname;
		expect(eventLink).toMatch(/^\/e\/[A-Za-z0-9_-]{22}$/);
	});

	const visitorContext = await browser.newContext({ storageState: { cookies: [], origins: [] } });
	const visitor = await visitorContext.newPage();

	await test.step("a signed-out visitor RSVPs and lands on their invitation", async () => {
		await openPage(visitor, eventLink);
		await visitor.getByRole("button", { name: "Open the invite" }).click();
		await visitor.getByRole("button", { name: "RSVP" }).click();
		const rsvp = visitor.getByRole("tabpanel", { name: "RSVP" });
		await rsvp.getByLabel("Your name").fill("Shahana Begum");
		await rsvp.getByRole("radio", { name: "Yes, I'll come" }).click();
		await rsvp.getByRole("button", { name: "Send answer" }).click();

		await expect(visitor).toHaveURL(/\/i\/[A-Za-z0-9_-]{22}$/);
		invitationPath = new URL(visitor.url()).pathname;
	});

	await test.step("opening the event link again goes to the same invitation", async () => {
		await visitor.goto(eventLink);

		await expect(visitor).toHaveURL(new RegExp(`${invitationPath}$`));
		await waitForHydratedForms(visitor);
		await expect(visitor.getByText("Shahana Begum").first()).toBeVisible();
	});

	await visitorContext.close();
});
