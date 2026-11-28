// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { buildNewGuest } from "../../../../test/factories/guest.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { EventDetails } from "@/features/invitations/schemas/event-schemas";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

const missingId = "00000000-0000-4000-8000-000000000000";

describe("invitations: publishing and opening", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;
	let clock: Date;

	beforeEach(async () => {
		testDb = await createTestDb();
		clock = new Date("2026-11-20T10:00:00Z");
		invitations = createInvitations(testDb.db, { now: () => clock });
		host = await createHost(testDb.db);
	});

	afterEach(async () => {
		await testDb.close();
	});

	/** A published event in the Green arch design with one guest. */
	async function publishedInvitation(
		details: Partial<EventDetails> = {},
		guestName = "Rahim Uddin"
	) {
		const created = await invitations.createDraftEvent(
			host.id,
			buildEventDetails(details),
			"green-arch"
		);
		const added = await invitations.addGuest(
			host.id,
			created.id,
			buildNewGuest({ name: guestName })
		);
		if (!added) throw new Error("The host should own the event");
		await invitations.publishEvent(host.id, created.id);
		return { eventId: created.id, guest: added.guests[0] };
	}

	async function draftInvitation() {
		const draft = await invitations.createDraftEvent(host.id, buildEventDetails());
		const added = await invitations.addGuest(host.id, draft.id, buildNewGuest());
		if (!added) throw new Error("The host should own the event");
		return { eventId: draft.id, guest: added.guests[0] };
	}

	async function openedAtOf(eventId: string, guestId: string) {
		const list = await invitations.listGuests(host.id, eventId);
		return list?.guests.find(entry => entry.id === guestId)?.openedAt;
	}

	async function openPage(code: string) {
		const result = await invitations.openInvitation(code);
		if (result.status !== "available") throw new Error("The invitation should be available");
		return result.page;
	}

	describe("publishEvent", () => {
		it("should publish the host's draft event", async () => {
			const draft = await invitations.createDraftEvent(host.id, buildEventDetails());

			const published = await invitations.publishEvent(host.id, draft.id);

			expect(published?.status).toBe("published");
			expect((await invitations.getEvent(host.id, draft.id))?.status).toBe("published");
		});

		it("should record when the event was first published", async () => {
			const draft = await invitations.createDraftEvent(host.id, buildEventDetails());

			const published = await invitations.publishEvent(host.id, draft.id);

			expect(published?.publishedAt).toEqual(new Date("2026-11-20T10:00:00Z"));
		});

		it("should keep the first publish time when the host publishes it again", async () => {
			const draft = await invitations.createDraftEvent(host.id, buildEventDetails());
			await invitations.publishEvent(host.id, draft.id);
			clock = new Date("2026-11-21T10:00:00Z");

			const again = await invitations.publishEvent(host.id, draft.id);

			expect(again?.status).toBe("published");
			expect(again?.publishedAt).toEqual(new Date("2026-11-20T10:00:00Z"));
		});

		it("should refuse and keep the draft when another host publishes it", async () => {
			const draft = await invitations.createDraftEvent(host.id, buildEventDetails());
			const otherHost = await createHost(testDb.db);

			const result = await invitations.publishEvent(otherHost.id, draft.id);

			expect(result).toBeNull();
			expect((await invitations.getEvent(host.id, draft.id))?.status).toBe("draft");
		});

		it.each([missingId, "not-a-uuid"])(
			"should return null when the event id is %s",
			async eventId => {
				expect(await invitations.publishEvent(host.id, eventId)).toBeNull();
			}
		);
	});

	describe("openInvitation", () => {
		it("should return the guest page content when the guest's event is published", async () => {
			const { guest } = await publishedInvitation({}, "Rahim Uddin");

			const result = await invitations.openInvitation(guest.code);

			expect(result).toEqual({
				status: "available",
				page: expect.objectContaining({
					language: "bn",
					designId: "green-arch",
					guestName: "Rahim Uddin",
					seatLimit: 2
				})
			});
		});

		it("should give the start as an instant in the event's time zone", async () => {
			const { guest } = await publishedInvitation({
				date: "2026-12-12",
				startTime: "13:30",
				timeZone: "Asia/Dhaka"
			});

			const page = await openPage(guest.code);

			expect(page.startsAt).toEqual(new Date("2026-12-12T07:30:00Z"));
			expect(page.timeZone).toBe("Asia/Dhaka");
		});

		it("should give the card content in the event language, with the Bengali date", async () => {
			const { guest } = await publishedInvitation({ date: "2026-12-12", startTime: "13:30" });

			const page = await openPage(guest.code);

			expect(page.card).toEqual(
				expect.objectContaining({
					language: "bn",
					dateLabel: "১২ ডিসেম্বর ২০২৬, শনিবার",
					timeLabel: "দুপুর ১:৩০ টা",
					bengaliDate: "২৭ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ",
					venueName: "Sample Community Hall"
				})
			);
		});

		it("should give English card content for an English event", async () => {
			const { guest } = await publishedInvitation({
				language: "en",
				title: "Walima Invitation",
				date: "2026-12-12",
				startTime: "13:30"
			});

			const page = await openPage(guest.code);

			expect(page.language).toBe("en");
			expect(page.card).toEqual(
				expect.objectContaining({
					dateLabel: "Saturday, 12 December 2026",
					timeLabel: "1:30 PM",
					bengaliDate: ""
				})
			);
		});

		it("should use the guest's own seat limit when the host set one", async () => {
			const { guest } = await publishedInvitation({ defaultSeatLimit: 2 });
			await invitations.updateGuest(host.id, guest.id, {
				name: guest.name,
				phone: "",
				seatLimit: 6
			});

			const page = await openPage(guest.code);

			expect(page.seatLimit).toBe(6);
		});

		it.each([
			["the event's design when the guest has none", null, "green-arch"],
			["the guest's own design when the host chose one", "jamdani", "jamdani"]
		] as const)("should show %s", async (_label, guestDesign, expected) => {
			const { guest } = await publishedInvitation();
			await invitations.updateGuest(host.id, guest.id, {
				name: guest.name,
				phone: "",
				seatLimit: null,
				designId: guestDesign
			});

			const page = await openPage(guest.code);

			expect(page.designId).toBe(expected);
		});

		it("should give each inviter a tap-to-call link with plain digits, and none without a phone", async () => {
			const { guest } = await publishedInvitation({
				inviters: [
					{ name: "Karim Ahmed", relation: "Groom's father", phone: "+880 1700-000000" },
					{ name: "Salma Begum", relation: "", phone: "" }
				]
			});

			const page = await openPage(guest.code);

			expect(page.inviters).toEqual([
				{
					name: "Karim Ahmed",
					relation: "Groom's father",
					phone: "+৮৮০ ১৭০০-০০০০০০",
					phoneHref: "tel:+8801700000000"
				},
				{ name: "Salma Begum", relation: "", phone: "", phoneHref: "" }
			]);
		});

		it("should link to the host's Google Maps link when there is one", async () => {
			const { guest } = await publishedInvitation({ mapsUrl: "https://maps.app.goo.gl/abc123" });

			const page = await openPage(guest.code);

			expect(page.mapsUrl).toBe("https://maps.app.goo.gl/abc123");
		});

		it("should build a Google Maps search from the venue and address when there is no link", async () => {
			const { guest } = await publishedInvitation({
				mapsUrl: "",
				venueName: "Sample Hall",
				address: "12 Example Road, Dhaka"
			});

			const page = await openPage(guest.code);

			expect(page.mapsUrl).toBe(
				"https://www.google.com/maps/search/?api=1&query=Sample%20Hall%2C%2012%20Example%20Road%2C%20Dhaka"
			);
		});

		it("should show an edit to the published event the next time the guest opens it", async () => {
			const { eventId, guest } = await publishedInvitation({ venueName: "Old Hall" });
			await invitations.updateEvent(host.id, eventId, buildEventDetails({ venueName: "New Hall" }));

			const page = await openPage(guest.code);

			expect(page.card.venueName).toBe("New Hall");
		});

		it("should show a changed date and time the next time the guest opens it", async () => {
			const { eventId, guest } = await publishedInvitation({
				date: "2026-12-12",
				startTime: "18:00"
			});
			const before = await openPage(guest.code);

			await invitations.updateEvent(
				host.id,
				eventId,
				buildEventDetails({ date: "2026-12-19", startTime: "20:30" })
			);

			const after = await openPage(guest.code);
			expect(after.startsAt.getTime()).toBeGreaterThan(before.startsAt.getTime());
			expect(after.card.dateLabel).not.toBe(before.card.dateLabel);
			expect(after.card.timeLabel).not.toBe(before.card.timeLabel);
		});

		it("should keep the guests and their codes when the host edits a published event", async () => {
			// RSVPs (ticket #8) hang off the guest row, so they survive the same way.
			const { eventId, guest } = await publishedInvitation();

			await invitations.updateEvent(host.id, eventId, buildEventDetails({ title: "New title" }));

			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests.map(entry => entry.code)).toEqual([guest.code]);
			expect((await invitations.getEvent(host.id, eventId))?.status).toBe("published");
		});

		it("should be unavailable while the event is a draft", async () => {
			const { guest } = await draftInvitation();

			expect(await invitations.openInvitation(guest.code)).toEqual({ status: "unavailable" });
		});

		it("should be unavailable when the host removed the guest", async () => {
			const { guest } = await publishedInvitation();
			await invitations.removeGuest(host.id, guest.id);

			expect(await invitations.openInvitation(guest.code)).toEqual({ status: "unavailable" });
		});

		it("should be unavailable when the event was deleted", async () => {
			const { eventId, guest } = await publishedInvitation();
			await invitations.deleteEvent(host.id, eventId);

			expect(await invitations.openInvitation(guest.code)).toEqual({ status: "unavailable" });
		});

		it.each(["", "short", "AAAAAAAAAAAAAAAAAAAAAA", "not a code, with spaces", "x".repeat(200)])(
			"should be unavailable for the unknown code %j",
			async code => {
				await publishedInvitation();

				expect(await invitations.openInvitation(code)).toEqual({ status: "unavailable" });
			}
		);
	});

	describe("previewInvitation", () => {
		it("should build the guest page for a sample guest from the host's published event", async () => {
			const { eventId } = await publishedInvitation({ title: "Walima" }, "Rahim Uddin");

			const page = await invitations.previewInvitation(host.id, eventId);

			expect(page).toEqual(
				expect.objectContaining({
					language: "bn",
					designId: "green-arch",
					guestName: "রহিম উদ্দিন",
					seatLimit: 2
				})
			);
			expect(page?.card.title).toBe("Walima");
		});

		it("should work for a draft event", async () => {
			const { eventId } = await draftInvitation();

			const page = await invitations.previewInvitation(host.id, eventId);

			expect(page?.designId).toBe("red-and-gold");
		});

		it("should show the design the host asked to preview", async () => {
			const { eventId } = await draftInvitation();

			const page = await invitations.previewInvitation(host.id, eventId, "navy-jali");

			expect(page?.designId).toBe("navy-jali");
		});

		it("should use an English sample name on an English event", async () => {
			const draft = await invitations.createDraftEvent(
				host.id,
				buildEventDetails({ language: "en" })
			);

			const page = await invitations.previewInvitation(host.id, draft.id);

			expect(page?.guestName).toBe("Guest Name");
		});

		it("should not use any real guest's name", async () => {
			const { eventId } = await publishedInvitation({}, "Rahim Uddin");

			const page = await invitations.previewInvitation(host.id, eventId);

			expect(page?.guestName).not.toBe("Rahim Uddin");
		});

		it("should refuse another host's event", async () => {
			const { eventId } = await publishedInvitation();
			const otherHost = await createHost(testDb.db);

			expect(await invitations.previewInvitation(otherHost.id, eventId)).toBeNull();
		});

		it.each([missingId, "not-a-uuid"])("should return null when the event id is %s", async id => {
			expect(await invitations.previewInvitation(host.id, id)).toBeNull();
		});

		it("should record no opened on the event's guests", async () => {
			const { eventId, guest } = await publishedInvitation();

			await invitations.previewInvitation(host.id, eventId);

			expect(await openedAtOf(eventId, guest.id)).toBeNull();
		});
	});

	describe("recordOpened", () => {
		it("should record the first time a guest opens the invitation", async () => {
			const { eventId, guest } = await publishedInvitation();

			const recorded = await invitations.recordOpened(guest.code, null);

			expect(recorded).toBe(true);
			expect(await openedAtOf(eventId, guest.id)).toEqual(new Date("2026-11-20T10:00:00Z"));
		});

		it("should keep the first time when the guest opens it again", async () => {
			const { eventId, guest } = await publishedInvitation();
			await invitations.recordOpened(guest.code, null);
			clock = new Date("2026-11-22T08:00:00Z");

			const recorded = await invitations.recordOpened(guest.code, null);

			expect(recorded).toBe(false);
			expect(await openedAtOf(eventId, guest.id)).toEqual(new Date("2026-11-20T10:00:00Z"));
		});

		it("should not record it when the viewer is the event's host", async () => {
			const { eventId, guest } = await publishedInvitation();

			const recorded = await invitations.recordOpened(guest.code, host.id);

			expect(recorded).toBe(false);
			expect(await openedAtOf(eventId, guest.id)).toBeNull();
		});

		it("should record it when the viewer is signed in as another host", async () => {
			const { eventId, guest } = await publishedInvitation();
			const otherHost = await createHost(testDb.db);

			expect(await invitations.recordOpened(guest.code, otherHost.id)).toBe(true);
			expect(await openedAtOf(eventId, guest.id)).toEqual(new Date("2026-11-20T10:00:00Z"));
		});

		it("should not record it while the event is a draft", async () => {
			const { eventId, guest } = await draftInvitation();

			expect(await invitations.recordOpened(guest.code, null)).toBe(false);
			expect(await openedAtOf(eventId, guest.id)).toBeNull();
		});

		it("should only mark the guest whose code it is", async () => {
			const { eventId, guest } = await publishedInvitation();
			const other = await invitations.addGuest(host.id, eventId, buildNewGuest({ name: "Other" }));
			const otherGuest = other?.guests[0];
			if (!otherGuest) throw new Error("The host should own the event");

			await invitations.recordOpened(guest.code, null);

			expect(await openedAtOf(eventId, otherGuest.id)).toBeNull();
		});

		it.each(["", "unknown-code-unknown-co"])(
			"should record nothing for the unknown code %j",
			async code => {
				await publishedInvitation();

				expect(await invitations.recordOpened(code, null)).toBe(false);
			}
		);
	});
});
