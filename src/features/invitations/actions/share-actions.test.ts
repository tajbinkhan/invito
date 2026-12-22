// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { buildNewGuest } from "../../../../test/factories/guest.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { refreshMock } from "../../../../test/mocks/next-cache";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	markRemindedAction,
	markSentAction,
	saveReminderMessageAction,
	saveShareMessageAction
} from "@/features/invitations/actions/share-actions";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";
import {
	defaultReminderTemplate,
	defaultShareTemplate
} from "@/features/sharing/utils/share-message";

// The actions run against the real invitation module on PGlite. Only the
// signed-in host and the module instance are replaced (see event-actions.test.ts).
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

describe("share actions", () => {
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

	async function eventWithGuest() {
		const created = await invitations.createDraftEvent(
			host.id,
			buildEventDetails({ language: "en" })
		);
		const added = await invitations.addGuest(host.id, created.id, buildNewGuest());
		if (!added) throw new Error("The host should own the event");
		return { eventId: created.id, guestId: added.guests[0].id };
	}

	describe("saveShareMessageAction", () => {
		it("should save the host's message and refresh the page", async () => {
			const { eventId } = await eventWithGuest();

			const result = await saveShareMessageAction(eventId, { template: " Hi {guest} {link} " });

			expect(result).toEqual({ ok: true });
			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				template: "Hi {guest} {link}",
				isDefault: false
			});
			expect(refreshMock).toHaveBeenCalled();
		});

		it("should keep following the default when the host saves the default text", async () => {
			const { eventId } = await eventWithGuest();
			await saveShareMessageAction(eventId, { template: "Hi {guest} {link}" });

			await saveShareMessageAction(eventId, { template: defaultShareTemplate("en") });

			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				isDefault: true
			});
		});

		it("should refuse a message without the link, with the field's error", async () => {
			const { eventId } = await eventWithGuest();

			const result = await saveShareMessageAction(eventId, { template: "Hi {guest}" });

			expect(result).toMatchObject({
				ok: false,
				fieldErrors: [
					{
						path: "template",
						message: "Keep {link} in the message so each guest gets their link"
					}
				]
			});
		});

		it("should refuse another host's event", async () => {
			const { eventId } = await eventWithGuest();
			app.host = await createHost(testDb.db);

			const result = await saveShareMessageAction(eventId, { template: "Mine {link}" });

			expect(result).toMatchObject({ ok: false, message: "This event could not be found." });
			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				isDefault: true
			});
		});
	});

	describe("saveReminderMessageAction", () => {
		it("should save the host's reminder, leave the share message alone and refresh the page", async () => {
			const { eventId } = await eventWithGuest();

			const result = await saveReminderMessageAction(eventId, { template: " Coming? {link} " });

			expect(result).toEqual({ ok: true });
			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				reminderTemplate: "Coming? {link}",
				isDefault: true
			});
			expect(refreshMock).toHaveBeenCalled();
		});

		it("should keep following the default when the host saves the default reminder", async () => {
			const { eventId } = await eventWithGuest();
			await saveReminderMessageAction(eventId, { template: defaultReminderTemplate("en") });

			await invitations.updateEvent(host.id, eventId, buildEventDetails({ language: "bn" }));

			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				reminderTemplate: defaultReminderTemplate("bn")
			});
		});

		it("should refuse a reminder without the link", async () => {
			const { eventId } = await eventWithGuest();

			const result = await saveReminderMessageAction(eventId, { template: "Coming?" });

			expect(result).toMatchObject({ ok: false, fieldErrors: [{ path: "template" }] });
		});

		it("should refuse another host's event", async () => {
			const { eventId } = await eventWithGuest();
			app.host = await createHost(testDb.db);

			const result = await saveReminderMessageAction(eventId, { template: "Mine {link}" });

			expect(result).toMatchObject({ ok: false, message: "This event could not be found." });
		});
	});

	describe("markRemindedAction", () => {
		it("should record the reminder and refresh the guest list", async () => {
			const { eventId, guestId } = await eventWithGuest();

			const result = await markRemindedAction(guestId);

			expect(result).toEqual({ ok: true });
			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests[0].remindedAt).toBeInstanceOf(Date);
			expect(refreshMock).toHaveBeenCalled();
		});

		it("should refuse another host's guest", async () => {
			const { guestId } = await eventWithGuest();
			app.host = await createHost(testDb.db);

			expect(await markRemindedAction(guestId)).toEqual({
				ok: false,
				message: "This guest is no longer on the list."
			});
		});

		it.each([[42], [undefined], ["00000000-0000-4000-8000-000000000000"]])(
			"should refuse the guest id %j",
			async guestId => {
				expect(await markRemindedAction(guestId)).toEqual({
					ok: false,
					message: "This guest is no longer on the list."
				});
			}
		);
	});

	describe("markSentAction", () => {
		it("should mark the guest sent and refresh the guest list", async () => {
			const { eventId, guestId } = await eventWithGuest();

			const result = await markSentAction(guestId);

			expect(result).toEqual({ ok: true });
			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests[0].sentAt).toBeInstanceOf(Date);
			expect(refreshMock).toHaveBeenCalled();
		});

		it.each([[42], [undefined], ["00000000-0000-4000-8000-000000000000"]])(
			"should refuse the guest id %j",
			async guestId => {
				expect(await markSentAction(guestId)).toEqual({
					ok: false,
					message: "This guest is no longer on the list."
				});
			}
		);
	});
});
