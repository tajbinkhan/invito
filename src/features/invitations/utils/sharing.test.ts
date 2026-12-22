// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { buildNewGuest } from "../../../../test/factories/guest.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";
import { defaultReminderTemplate } from "@/features/sharing/utils/share-message";

const missingId = "00000000-0000-4000-8000-000000000000";

describe("invitations: sharing", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;
	let otherHost: TestHost;
	let clock: Date;

	beforeEach(async () => {
		testDb = await createTestDb();
		clock = new Date("2026-11-20T10:00:00Z");
		invitations = createInvitations(testDb.db, { now: () => clock });
		host = await createHost(testDb.db);
		otherHost = await createHost(testDb.db);
	});

	afterEach(async () => {
		await testDb.close();
	});

	async function eventWithGuest(language: "bn" | "en" = "en") {
		const created = await invitations.createDraftEvent(
			host.id,
			buildEventDetails({ language, title: "Walima Invitation" })
		);
		const added = await invitations.addGuest(host.id, created.id, buildNewGuest());
		if (!added) throw new Error("The host should own the event");
		return { eventId: created.id, guest: added.guests[0] };
	}

	async function storedGuest(eventId: string, guestId: string) {
		const list = await invitations.listGuests(host.id, eventId);
		return list?.guests.find(entry => entry.id === guestId);
	}

	async function sentAtOf(eventId: string, guestId: string) {
		return (await storedGuest(eventId, guestId))?.sentAt;
	}

	describe("getShareSettings", () => {
		it.each([
			["en", "Dear {guest},"],
			["bn", "প্রিয় {guest},"]
		] as const)(
			"should start a %s event with the default message in its language",
			async (language, opening) => {
				const { eventId } = await eventWithGuest(language);

				const settings = await invitations.getShareSettings(host.id, eventId);

				expect(settings).toMatchObject({
					eventTitle: "Walima Invitation",
					language,
					isDefault: true
				});
				expect(settings?.template.startsWith(opening)).toBe(true);
			}
		);

		it.each([
			["another host's event", "other"],
			["a missing event", missingId],
			["a malformed id", "not-a-uuid"]
		])("should return null for %s", async (_, which) => {
			const { eventId } = await eventWithGuest();
			const id = which === "other" ? eventId : which;
			const asHost = which === "other" ? otherHost.id : host.id;

			expect(await invitations.getShareSettings(asHost, id)).toBeNull();
		});
	});

	describe("saveShareMessage", () => {
		it("should keep the host's own message for the event", async () => {
			const { eventId } = await eventWithGuest();

			await invitations.saveShareMessage(host.id, eventId, "Hi {guest}! {link}");

			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				template: "Hi {guest}! {link}",
				isDefault: false
			});
		});

		it("should go back to the default message when saved with null", async () => {
			const { eventId } = await eventWithGuest();
			await invitations.saveShareMessage(host.id, eventId, "Hi {guest}! {link}");

			await invitations.saveShareMessage(host.id, eventId, null);

			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				isDefault: true
			});
		});

		it("should not change another host's event", async () => {
			const { eventId } = await eventWithGuest();

			const saved = await invitations.saveShareMessage(otherHost.id, eventId, "Mine {link}");

			expect(saved).toBeNull();
			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				isDefault: true
			});
		});
	});

	describe("saveReminderMessage", () => {
		it.each(["en", "bn"] as const)(
			"should start a %s event with the default reminder in its language",
			async language => {
				const { eventId } = await eventWithGuest(language);

				expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
					reminderTemplate: defaultReminderTemplate(language)
				});
			}
		);

		it("should keep the host's own reminder and leave the share message alone", async () => {
			const { eventId } = await eventWithGuest();

			await invitations.saveReminderMessage(host.id, eventId, "Coming, {guest}? {link}");

			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				reminderTemplate: "Coming, {guest}? {link}",
				isDefault: true
			});
		});

		it("should go back to the default reminder when saved with null", async () => {
			const { eventId } = await eventWithGuest();
			await invitations.saveReminderMessage(host.id, eventId, "Coming, {guest}? {link}");

			await invitations.saveReminderMessage(host.id, eventId, null);

			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				reminderTemplate: defaultReminderTemplate("en")
			});
		});

		it("should not change another host's event", async () => {
			const { eventId } = await eventWithGuest();

			const saved = await invitations.saveReminderMessage(otherHost.id, eventId, "Mine {link}");

			expect(saved).toBeNull();
			expect(await invitations.getShareSettings(host.id, eventId)).toMatchObject({
				reminderTemplate: defaultReminderTemplate("en")
			});
		});
	});

	describe("markReminded", () => {
		it("should record the latest reminder and keep when the invitation was first sent", async () => {
			const { eventId, guest } = await eventWithGuest();
			const sentAt = new Date(clock);
			await invitations.markSent(host.id, guest.id);
			clock = new Date("2026-11-22T08:00:00Z");
			await invitations.markReminded(host.id, guest.id);
			clock = new Date("2026-11-25T08:00:00Z");

			const remindedAt = await invitations.markReminded(host.id, guest.id);

			expect(remindedAt).toEqual(clock);
			expect(await storedGuest(eventId, guest.id)).toMatchObject({ sentAt, remindedAt: clock });
		});

		it.each([
			["another host's guest", "other"],
			["a missing guest", missingId],
			["a malformed id", "not-a-uuid"]
		])("should return null and record nothing for %s", async (_, which) => {
			const { eventId, guest } = await eventWithGuest();
			const id = which === "other" ? guest.id : which;
			const asHost = which === "other" ? otherHost.id : host.id;

			expect(await invitations.markReminded(asHost, id)).toBeNull();
			expect((await storedGuest(eventId, guest.id))?.remindedAt).toBeNull();
		});
	});

	describe("markSent", () => {
		it("should record the first time the host shares a guest's link", async () => {
			const { eventId, guest } = await eventWithGuest();

			const sentAt = await invitations.markSent(host.id, guest.id);

			expect(sentAt).toEqual(clock);
			expect(await sentAtOf(eventId, guest.id)).toEqual(clock);
		});

		it("should keep the first time when the link is shared again", async () => {
			const { eventId, guest } = await eventWithGuest();
			const first = new Date(clock);
			await invitations.markSent(host.id, guest.id);
			clock = new Date("2026-11-21T08:00:00Z");

			const sentAt = await invitations.markSent(host.id, guest.id);

			expect(sentAt).toEqual(first);
			expect(await sentAtOf(eventId, guest.id)).toEqual(first);
		});

		it.each([
			["another host's guest", "other"],
			["a missing guest", missingId],
			["a malformed id", "not-a-uuid"]
		])("should return null and record nothing for %s", async (_, which) => {
			const { eventId, guest } = await eventWithGuest();
			const id = which === "other" ? guest.id : which;
			const asHost = which === "other" ? otherHost.id : host.id;

			expect(await invitations.markSent(asHost, id)).toBeNull();
			expect(await sentAtOf(eventId, guest.id)).toBeNull();
		});
	});
});
