// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { refreshMock } from "../../../../test/mocks/next-cache";
import { cookieStoreMock } from "../../../../test/mocks/next-headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	joinEventLinkAction,
	resetEventLinkAction,
	setEventLinkAction
} from "@/features/invitations/actions/event-link-actions";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

// The actions run against the real invitation module on PGlite. Only the
// signed-in host and the module instance are replaced (see share-actions.test.ts).
const app = vi.hoisted(() => ({
	host: null as TestHost | null,
	/** Who opens the event link. Signed out (null) unless a test signs someone in. */
	viewer: null as TestHost | null,
	invitations: null as Invitations | null
}));

vi.mock("@/features/auth/utils/session", () => ({
	requireHost: async () => {
		if (!app.host) throw new Error("No signed-in host in this test");
		return app.host;
	},
	getCurrentHost: async () => app.viewer
}));

vi.mock("@/features/invitations/utils/app-invitations", () => ({
	get invitations() {
		return app.invitations;
	}
}));

// Before the sample event starts, so its RSVPs are open.
const now = new Date("2026-12-01T10:00:00Z");

describe("event link actions", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;

	beforeEach(async () => {
		testDb = await createTestDb();
		invitations = createInvitations(testDb.db, { now: () => now });
		host = await createHost(testDb.db);
		app.invitations = invitations;
		app.host = host;
	});

	afterEach(async () => {
		app.invitations = null;
		app.host = null;
		app.viewer = null;
		await testDb.close();
	});

	async function draftEventId() {
		return (await invitations.createDraftEvent(host.id, buildEventDetails())).id;
	}

	describe("setEventLinkAction", () => {
		it("should turn the link on and refresh the page", async () => {
			const eventId = await draftEventId();

			const result = await setEventLinkAction(eventId, true);

			expect(result).toMatchObject({ ok: true, link: { on: true } });
			expect(refreshMock).toHaveBeenCalledOnce();
		});

		it.each([{ on: "true" }, { on: 1 }, { on: null }])(
			"should refuse $on as the on/off value and change nothing",
			async ({ on }) => {
				const eventId = await draftEventId();

				const result = await setEventLinkAction(eventId, on);

				expect(result).toEqual({ ok: false, message: "This event could not be found." });
				expect((await invitations.getEventLink(host.id, eventId))?.on).toBe(false);
			}
		);

		it("should refuse another host's event", async () => {
			const eventId = await draftEventId();
			app.host = await createHost(testDb.db);

			const result = await setEventLinkAction(eventId, true);

			expect(result).toEqual({ ok: false, message: "This event could not be found." });
			expect(refreshMock).not.toHaveBeenCalled();
		});
	});

	describe("resetEventLinkAction", () => {
		it("should give the link a new code", async () => {
			const eventId = await draftEventId();
			const before = await invitations.turnOnEventLink(host.id, eventId);

			const result = await resetEventLinkAction(eventId);

			expect(result.ok && result.link.code).not.toBe(before?.code);
			expect(refreshMock).toHaveBeenCalledOnce();
		});

		it("should refuse an event id that is not a string", async () => {
			expect(await resetEventLinkAction(42)).toEqual({
				ok: false,
				message: "This event could not be found."
			});
		});
	});

	describe("joinEventLinkAction", () => {
		async function eventLinkCode() {
			const eventId = await draftEventId();
			await invitations.publishEvent(host.id, eventId);
			const link = await invitations.turnOnEventLink(host.id, eventId);
			return { eventId, code: link?.code ?? "" };
		}

		const values = { name: "  Karim  ", phone: "", attending: "yes", partySize: 1 };

		it("should add the visitor with their trimmed name and return their invitation code", async () => {
			const { eventId, code } = await eventLinkCode();

			const result = await joinEventLinkAction(code, values);

			expect(result).toEqual({ status: "joined", code: expect.stringMatching(/^[\w-]{22}$/) });
			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests[0]).toMatchObject({ name: "Karim", phone: "", joinedVia: "event-link" });
		});

		it.each([
			{ case: "an empty name", input: { ...values, name: " " } },
			{ case: "a malformed phone", input: { ...values, phone: "abc" } },
			{ case: "no answer", input: { ...values, attending: "" } },
			{ case: "a party size over the largest seat limit", input: { ...values, partySize: 51 } },
			{ case: "no values", input: null }
		])("should refuse $case and add no one", async ({ input }) => {
			const { eventId, code } = await eventLinkCode();

			const result = await joinEventLinkAction(code, input);

			expect(result).toEqual({ status: "invalid" });
			expect((await invitations.listGuests(host.id, eventId))?.guests).toHaveLength(0);
		});

		it("should refuse a code that is not a string", async () => {
			expect(await joinEventLinkAction(42, values)).toEqual({ status: "invalid" });
		});

		it("should remember the new guest's invitation code in a cookie scoped to the event link", async () => {
			const { code } = await eventLinkCode();

			const result = await joinEventLinkAction(code, values);

			if (result.status !== "joined") throw new Error(`Expected joined, got ${result.status}`);
			expect(cookieStoreMock.set).toHaveBeenCalledOnce();
			expect(cookieStoreMock.set).toHaveBeenCalledWith(
				"invito-event-link-guest",
				result.code,
				expect.objectContaining({ httpOnly: true, sameSite: "lax", path: `/e/${code}` })
			);
		});

		it.each([
			{ case: "invalid values", input: { ...values, name: "" } },
			{ case: "a party size over the event's seat limit", input: { ...values, partySize: 3 } }
		])("should set no cookie when the join is refused for $case", async ({ input }) => {
			const { code } = await eventLinkCode();

			await joinEventLinkAction(code, input);

			expect(cookieStoreMock.set).not.toHaveBeenCalled();
		});

		it("should pass on the module's refusal of a party size over the event's seat limit", async () => {
			const { code } = await eventLinkCode();

			const result = await joinEventLinkAction(code, { ...values, partySize: 3 });

			expect(result).toEqual({ status: "party-size", seatLimit: 2 });
		});

		it("should refuse the event's own signed-in host and add no one", async () => {
			const { eventId, code } = await eventLinkCode();
			app.viewer = host;

			const result = await joinEventLinkAction(code, values);

			expect(result).toEqual({ status: "preview" });
			expect((await invitations.listGuests(host.id, eventId))?.guests).toHaveLength(0);
		});
	});
});
