// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { buildNewGuest } from "../../../../test/factories/guest.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

import { buildCalendarResponse } from "./calendar-response";

const now = new Date("2026-11-20T10:00:00Z");

describe("buildCalendarResponse", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;

	beforeEach(async () => {
		testDb = await createTestDb();
		invitations = createInvitations(testDb.db, { now: () => now });
		host = await createHost(testDb.db);
	});

	afterEach(async () => {
		await testDb.close();
	});

	async function invitation(publish: boolean) {
		const created = await invitations.createDraftEvent(host.id, buildEventDetails());
		const added = await invitations.addGuest(host.id, created.id, buildNewGuest());
		if (!added) throw new Error("The host should own the event");
		if (publish) await invitations.publishEvent(host.id, created.id);
		return { eventId: created.id, guest: added.guests[0] };
	}

	it("should return a calendar file for a published invitation", async () => {
		const { guest } = await invitation(true);

		const response = await buildCalendarResponse(invitations, guest.code, now);

		expect(response.status).toBe(200);
		expect(response.headers.get("Content-Type")).toBe("text/calendar; charset=utf-8");
		expect(response.headers.get("Content-Disposition")).toBe(
			'attachment; filename="invitation.ics"'
		);
		const body = await response.text();
		expect(body).toContain("BEGIN:VEVENT");
		// The factory event starts 13:30 in Dhaka, which is 07:30 UTC.
		expect(body).toContain("DTSTART:20261212T073000Z");
		expect(body).toContain("DTSTAMP:20261120T100000Z");
	});

	it("should keep the invitation code out of the file and give a stable UID", async () => {
		const { guest } = await invitation(true);

		const first = await (await buildCalendarResponse(invitations, guest.code, now)).text();
		const second = await (await buildCalendarResponse(invitations, guest.code, now)).text();

		expect(first).not.toContain(guest.code);
		expect(first).toMatch(/^UID:[0-9a-f]{64}@invito$/m);
		expect(first.match(/^UID:.*$/m)?.[0]).toBe(second.match(/^UID:.*$/m)?.[0]);
	});

	it.each([
		["a published invitation", true],
		["a draft event", false]
	])("should tell crawlers and referrers to keep away for %s", async (_, publish) => {
		const { guest } = await invitation(publish);

		const response = await buildCalendarResponse(invitations, guest.code, now);

		expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow, noarchive");
		expect(response.headers.get("Referrer-Policy")).toBe("no-referrer");
	});

	it("should return 404 with no file for an unknown code", async () => {
		const response = await buildCalendarResponse(invitations, "A".repeat(22), now);
		expect(response.status).toBe(404);
		expect(response.headers.get("Content-Disposition")).toBeNull();
	});

	it("should return 404 for a malformed code", async () => {
		const response = await buildCalendarResponse(invitations, "short", now);
		expect(response.status).toBe(404);
	});

	it("should return 404 for a draft event", async () => {
		const { guest } = await invitation(false);
		const response = await buildCalendarResponse(invitations, guest.code, now);
		expect(response.status).toBe(404);
	});

	it("should return 404 for a removed guest", async () => {
		const { guest } = await invitation(true);
		await invitations.removeGuest(host.id, guest.id);
		const response = await buildCalendarResponse(invitations, guest.code, now);
		expect(response.status).toBe(404);
	});
});
