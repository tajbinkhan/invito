// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { buildNewGuest } from "../../../../test/factories/guest.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	cancelRsvpAction,
	recordOpenedAction,
	submitRsvpAction
} from "@/features/invitations/actions/invitation-actions";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

// The action runs against the real invitation module on PGlite. Only the app
// wirings are replaced: who is signed in (normally read from the session
// cookie; null for a guest) and the module instance (normally bound to Neon).
const app = vi.hoisted(() => ({
	viewer: null as TestHost | null,
	invitations: null as Invitations | null
}));

vi.mock("@/features/auth/utils/session", () => ({
	getCurrentHost: async () => app.viewer
}));

vi.mock("@/features/invitations/utils/app-invitations", () => ({
	get invitations() {
		return app.invitations;
	}
}));

describe("recordOpenedAction", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;

	beforeEach(async () => {
		testDb = await createTestDb();
		invitations = createInvitations(testDb.db);
		host = await createHost(testDb.db);
		app.invitations = invitations;
		app.viewer = null;
	});

	afterEach(async () => {
		app.invitations = null;
		app.viewer = null;
		await testDb.close();
	});

	async function publishedGuest() {
		const created = await invitations.createDraftEvent(host.id, buildEventDetails());
		const added = await invitations.addGuest(host.id, created.id, buildNewGuest());
		if (!added) throw new Error("The host should own the event");
		await invitations.publishEvent(host.id, created.id);
		return { eventId: created.id, guest: added.guests[0] };
	}

	async function isOpened(eventId: string) {
		const list = await invitations.listGuests(host.id, eventId);
		return list?.guests[0].openedAt !== null;
	}

	it("should mark the invitation opened when a guest who is not signed in opens it", async () => {
		const { eventId, guest } = await publishedGuest();

		await recordOpenedAction(guest.code);

		expect(await isOpened(eventId)).toBe(true);
	});

	it("should not mark it opened when the event's host opens the link while signed in", async () => {
		const { eventId, guest } = await publishedGuest();
		app.viewer = host;

		await recordOpenedAction(guest.code);

		expect(await isOpened(eventId)).toBe(false);
	});

	it.each([undefined, 42, { code: "x" }])(
		"should ignore the input %j that is not a code",
		async input => {
			await expect(recordOpenedAction(input)).resolves.toBeUndefined();
		}
	);
});

describe("RSVP actions", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;

	beforeEach(async () => {
		testDb = await createTestDb();
		invitations = createInvitations(testDb.db, { now: () => new Date("2026-12-01T10:00:00Z") });
		host = await createHost(testDb.db);
		app.invitations = invitations;
		app.viewer = null;
	});

	afterEach(async () => {
		app.invitations = null;
		await testDb.close();
	});

	async function publishedGuest() {
		const created = await invitations.createDraftEvent(host.id, buildEventDetails());
		const added = await invitations.addGuest(host.id, created.id, buildNewGuest());
		if (!added) throw new Error("The host should own the event");
		await invitations.publishEvent(host.id, created.id);
		return { eventId: created.id, guest: added.guests[0] };
	}

	it("should save the guest's answer", async () => {
		const { eventId, guest } = await publishedGuest();

		const result = await submitRsvpAction(guest.code, { attending: true, partySize: 2 });

		expect(result).toEqual({ status: "saved", rsvp: { attending: true, partySize: 2 } });
		expect((await invitations.listGuests(host.id, eventId))?.totals.attending.people).toBe(2);
	});

	it("should cancel the guest's answer", async () => {
		const { eventId, guest } = await publishedGuest();
		await submitRsvpAction(guest.code, { attending: false, partySize: 0 });

		const result = await cancelRsvpAction(guest.code);

		expect(result).toEqual({ status: "saved", rsvp: null });
		expect((await invitations.listGuests(host.id, eventId))?.totals.noAnswer).toBe(1);
	});

	it.each([
		{ attending: true, partySize: 0 },
		{ attending: true, partySize: 1.5 },
		{ attending: true, partySize: "2" },
		{ attending: false, partySize: 2 },
		{ attending: "yes", partySize: 1 },
		{ attending: true },
		null
	])("should refuse the malformed answer %j", async answer => {
		const { eventId, guest } = await publishedGuest();

		const result = await submitRsvpAction(guest.code, answer);

		expect(result).toEqual({ status: "invalid" });
		expect((await invitations.listGuests(host.id, eventId))?.totals.noAnswer).toBe(1);
	});

	it.each([undefined, 42, { code: "x" }])("should refuse the code %j", async code => {
		expect(await submitRsvpAction(code, { attending: true, partySize: 1 })).toEqual({
			status: "invalid"
		});
		expect(await cancelRsvpAction(code)).toEqual({ status: "invalid" });
	});
});
