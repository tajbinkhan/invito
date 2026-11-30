// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { cookieStoreMock } from "../../../../test/mocks/next-headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { returningGuestCode } from "@/features/guest-page/utils/returning-guest";
import { eventLinkCookieName } from "@/features/invitations/utils/event-link-cookie";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

// Runs against the real invitation module on PGlite; only the module instance
// is replaced (see event-link-actions.test.ts).
const app = vi.hoisted(() => ({ invitations: null as Invitations | null }));

vi.mock("@/features/invitations/utils/app-invitations", () => ({
	get invitations() {
		return app.invitations;
	}
}));

describe("returningGuestCode", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;

	beforeEach(async () => {
		testDb = await createTestDb();
		invitations = createInvitations(testDb.db, { now: () => new Date("2026-12-01T10:00:00Z") });
		host = await createHost(testDb.db);
		app.invitations = invitations;
	});

	afterEach(async () => {
		app.invitations = null;
		await testDb.close();
	});

	async function eventLink() {
		const created = await invitations.createDraftEvent(host.id, buildEventDetails());
		await invitations.publishEvent(host.id, created.id);
		const link = await invitations.turnOnEventLink(host.id, created.id);
		return { eventId: created.id, code: link?.code ?? "" };
	}

	async function join(code: string) {
		const result = await invitations.joinEventLink(
			code,
			{
				name: "Karim",
				phone: null,
				answer: { attending: true, partySize: 1 }
			},
			null
		);
		if (result.status !== "joined") throw new Error(`Expected joined, got ${result.status}`);
		return result.code;
	}

	it("should return the invitation code the cookie holds when it is a guest of this event", async () => {
		const { code } = await eventLink();
		const guestCode = await join(code);
		cookieStoreMock.set(eventLinkCookieName, guestCode);

		expect(await returningGuestCode(code)).toBe(guestCode);
	});

	it("should return null when the browser has no cookie", async () => {
		const { code } = await eventLink();

		expect(await returningGuestCode(code)).toBeNull();
	});

	it("should ignore a cookie holding a guest of another event", async () => {
		const { code } = await eventLink();
		const other = await eventLink();
		cookieStoreMock.set(eventLinkCookieName, await join(other.code));

		expect(await returningGuestCode(code)).toBeNull();
	});

	// The new address has its own cookie path, so the browser never sends it
	// the old cookie (see event-link-actions.test.ts). The old address must
	// not redirect either.
	it("should ignore the cookie on the old address after the link is reset", async () => {
		const { eventId, code } = await eventLink();
		cookieStoreMock.set(eventLinkCookieName, await join(code));
		await invitations.resetEventLink(host.id, eventId);

		expect(await returningGuestCode(code)).toBeNull();
	});

	it("should ignore a cookie holding something that is not an invitation code", async () => {
		const { code } = await eventLink();
		cookieStoreMock.set(eventLinkCookieName, "<script>");

		expect(await returningGuestCode(code)).toBeNull();
	});
});
