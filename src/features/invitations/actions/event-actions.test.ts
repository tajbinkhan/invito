// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { buildNewGuest } from "../../../../test/factories/guest.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { refreshMock } from "../../../../test/mocks/next-cache";
import { nextNavigationMock } from "../../../../test/mocks/next-navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	changeDesignAction,
	createDraftEventAction,
	deleteEventAction,
	publishEventAction,
	updateEventAction
} from "@/features/invitations/actions/event-actions";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

// The actions run against the real invitation module on PGlite. Only the two
// app wirings are replaced: the signed-in host (normally read from the
// session cookie) and the module instance (normally bound to Neon).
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

describe("event actions", () => {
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

	describe("createDraftEventAction", () => {
		it("should save the draft in the design the host picked", async () => {
			const result = await createDraftEventAction(buildEventDetails(), "green-arch");

			expect(result.ok).toBe(true);
			const [summary] = await invitations.listEvents(host.id);
			expect(summary.designId).toBe("green-arch");
		});

		it.each([["not-a-design"], [undefined], [42]])(
			"should refuse and save nothing when the design is %j",
			async designId => {
				const result = await createDraftEventAction(buildEventDetails(), designId);

				expect(result).toMatchObject({ ok: false, message: "Pick a design for the card." });
				expect(await invitations.listEvents(host.id)).toEqual([]);
			}
		);
	});

	describe("changeDesignAction", () => {
		it("should change the design when the signed-in host owns the event", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());

			const result = await changeDesignAction(created.id, "ivory-alpona");

			expect(result).toEqual({ ok: true, designId: "ivory-alpona" });
			expect((await invitations.getEvent(host.id, created.id))?.designId).toBe("ivory-alpona");
		});

		it("should refresh the host's page when the design changes, so the guest forms offer the new design", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());

			await changeDesignAction(created.id, "navy-jali");

			expect(refreshMock).toHaveBeenCalled();
		});

		it("should not refresh the page when the design change is refused", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());

			await changeDesignAction(created.id, "not-a-design");

			expect(refreshMock).not.toHaveBeenCalled();
		});

		it("should refuse and keep the design when another host is signed in", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails(), "jamdani");
			app.host = await createHost(testDb.db);

			const result = await changeDesignAction(created.id, "navy-jali");

			expect(result).toEqual({ ok: false, message: "This event could not be found." });
			expect((await invitations.getEvent(host.id, created.id))?.designId).toBe("jamdani");
		});

		it.each([["not-a-design"], [null], [""]])(
			"should refuse and keep the design when the design is %j",
			async designId => {
				const created = await invitations.createDraftEvent(host.id, buildEventDetails());

				const result = await changeDesignAction(created.id, designId);

				expect(result).toEqual({ ok: false, message: "Pick a design for the card." });
				expect((await invitations.getEvent(host.id, created.id))?.designId).toBe("red-and-gold");
			}
		);

		it.each([[123], [undefined], ["not-a-uuid"]])(
			"should report the event as missing when the event id is %j",
			async eventId => {
				const result = await changeDesignAction(eventId, "navy-jali");

				expect(result).toEqual({ ok: false, message: "This event could not be found." });
			}
		);
	});

	describe("publishEventAction", () => {
		it("should publish the event and refresh the page when the signed-in host owns it", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());

			const result = await publishEventAction(created.id);

			expect(result).toEqual({ ok: true });
			expect((await invitations.getEvent(host.id, created.id))?.status).toBe("published");
			expect(refreshMock).toHaveBeenCalled();
		});

		it("should refuse and keep the draft when another host is signed in", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());
			app.host = await createHost(testDb.db);

			const result = await publishEventAction(created.id);

			expect(result).toEqual({ ok: false, message: "This event could not be found." });
			expect((await invitations.getEvent(host.id, created.id))?.status).toBe("draft");
		});

		it.each([[123], [undefined], ["not-a-uuid"]])(
			"should report the event as missing when the event id is %j",
			async eventId => {
				expect(await publishEventAction(eventId)).toEqual({
					ok: false,
					message: "This event could not be found."
				});
			}
		);
	});

	describe("updateEventAction", () => {
		it("should show the new venue to guests straight away and refresh the host's page", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());
			const added = await invitations.addGuest(host.id, created.id, buildNewGuest());
			await invitations.publishEvent(host.id, created.id);
			const code = added?.guests[0].code ?? "";

			const result = await updateEventAction(
				created.id,
				buildEventDetails({ venueName: "New Hall" })
			);

			expect(result).toEqual({ ok: true, eventId: created.id });
			expect(refreshMock).toHaveBeenCalled();
			const opened = await invitations.openInvitation(code);
			expect(opened.status === "available" && opened.page.card.venueName).toBe("New Hall");
		});
	});

	describe("deleteEventAction", () => {
		it("should delete the event and go to the events list when the signed-in host owns it", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());

			await deleteEventAction(created.id);

			expect(await invitations.getEvent(host.id, created.id)).toBeNull();
			expect(nextNavigationMock.redirect).toHaveBeenCalledWith("/events");
		});

		it("should refuse and keep the event when another host is signed in", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());
			app.host = await createHost(testDb.db);

			const result = await deleteEventAction(created.id);

			expect(result).toEqual({ ok: false, message: "This event could not be found." });
			expect(await invitations.getEvent(host.id, created.id)).not.toBeNull();
			expect(nextNavigationMock.redirect).not.toHaveBeenCalled();
		});

		it.each([[123], [undefined], ["not-a-uuid"]])(
			"should report the event as missing when the event id is %j",
			async eventId => {
				expect(await deleteEventAction(eventId)).toEqual({
					ok: false,
					message: "This event could not be found."
				});
			}
		);
	});
});
