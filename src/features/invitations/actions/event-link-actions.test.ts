// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { refreshMock } from "../../../../test/mocks/next-cache";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	resetEventLinkAction,
	setEventLinkAction
} from "@/features/invitations/actions/event-link-actions";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

// The actions run against the real invitation module on PGlite. Only the
// signed-in host and the module instance are replaced (see share-actions.test.ts).
const app = vi.hoisted(() => ({
	host: null as TestHost | null,
	invitations: null as Invitations | null
}));

vi.mock("@/features/auth/utils/session", () => ({
	requireHost: async () => {
		if (!app.host) throw new Error("No signed-in host in this test");
		return app.host;
	}
}));

vi.mock("@/features/invitations/utils/app-invitations", () => ({
	get invitations() {
		return app.invitations;
	}
}));

describe("event link actions", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;

	beforeEach(async () => {
		testDb = await createTestDb();
		invitations = createInvitations(testDb.db);
		host = await createHost(testDb.db);
		app.invitations = invitations;
		app.host = host;
	});

	afterEach(async () => {
		app.invitations = null;
		app.host = null;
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
});
