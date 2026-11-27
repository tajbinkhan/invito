// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { buildNewGuest } from "../../../../test/factories/guest.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { rsvp } from "@/lib/db/schema";

import type { EventDetails } from "@/features/invitations/schemas/event-schemas";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

// The event starts on 12 December 2026 at 13:30 in Dhaka (07:30 UTC) unless a
// test says otherwise. The clock is fixed a few days before.
describe("invitations: RSVPs", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;
	let clock: Date;

	beforeEach(async () => {
		testDb = await createTestDb();
		clock = new Date("2026-12-01T10:00:00Z");
		invitations = createInvitations(testDb.db, { now: () => clock });
		host = await createHost(testDb.db);
	});

	afterEach(async () => {
		await testDb.close();
	});

	/** A published event (default seat limit 2 unless overridden) with one guest. */
	async function publishedGuest(details: Partial<EventDetails> = {}) {
		const created = await invitations.createDraftEvent(host.id, buildEventDetails(details));
		const added = await invitations.addGuest(host.id, created.id, buildNewGuest());
		if (!added) throw new Error("The host should own the event");
		await invitations.publishEvent(host.id, created.id);
		return { eventId: created.id, guest: added.guests[0] };
	}

	async function pageOf(code: string) {
		const result = await invitations.openInvitation(code);
		if (result.status !== "available") throw new Error("The invitation should be available");
		return result.page;
	}

	describe("submitRsvp", () => {
		it("should save an attending answer and show it on the guest's page", async () => {
			const { guest } = await publishedGuest();

			const result = await invitations.submitRsvp(guest.code, { attending: true, partySize: 2 });

			expect(result).toEqual({ status: "saved", rsvp: { attending: true, partySize: 2 } });
			expect((await pageOf(guest.code)).rsvp).toEqual({ attending: true, partySize: 2 });
		});

		it.each([
			{ partySize: 0, saved: false, case: "below 1" },
			{ partySize: 1, saved: true, case: "at 1" },
			{ partySize: 2, saved: true, case: "below the seat limit of 3" },
			{ partySize: 3, saved: true, case: "at the seat limit of 3" },
			{ partySize: 4, saved: false, case: "above the seat limit of 3" }
		])(
			"should save=$saved an attending party size of $partySize ($case)",
			async ({ partySize, saved }) => {
				const { guest } = await publishedGuest({ defaultSeatLimit: 3 });

				const result = await invitations.submitRsvp(guest.code, { attending: true, partySize });

				if (saved) {
					expect(result).toEqual({ status: "saved", rsvp: { attending: true, partySize } });
				} else {
					expect(result).toEqual({ status: "party-size", seatLimit: 3 });
					expect((await pageOf(guest.code)).rsvp).toBeNull();
				}
			}
		);

		it("should check the party size against the guest's own seat limit when the host set one", async () => {
			const { guest } = await publishedGuest({ defaultSeatLimit: 2 });
			await invitations.updateGuest(host.id, guest.id, {
				name: guest.name,
				phone: "",
				seatLimit: 5
			});

			const atLimit = await invitations.submitRsvp(guest.code, { attending: true, partySize: 5 });
			const aboveLimit = await invitations.submitRsvp(guest.code, {
				attending: true,
				partySize: 6
			});

			expect(atLimit.status).toBe("saved");
			expect(aboveLimit).toEqual({ status: "party-size", seatLimit: 5 });
		});

		it("should save a not attending answer with a party size of 0", async () => {
			const { guest } = await publishedGuest();

			const result = await invitations.submitRsvp(guest.code, { attending: false, partySize: 0 });

			expect(result).toEqual({ status: "saved", rsvp: { attending: false, partySize: 0 } });
		});

		it("should change an earlier answer instead of adding a second one", async () => {
			const { eventId, guest } = await publishedGuest();
			await invitations.submitRsvp(guest.code, { attending: true, partySize: 2 });

			await invitations.submitRsvp(guest.code, { attending: false, partySize: 0 });

			expect((await pageOf(guest.code)).rsvp).toEqual({ attending: false, partySize: 0 });
			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.totals).toEqual({
				attending: { guests: 0, people: 0 },
				notAttending: 1,
				noAnswer: 0
			});
		});
	});

	describe("cancelRsvp", () => {
		it("should remove the answer so the guest has not answered again", async () => {
			const { eventId, guest } = await publishedGuest();
			await invitations.submitRsvp(guest.code, { attending: true, partySize: 2 });

			const result = await invitations.cancelRsvp(guest.code);

			expect(result).toEqual({ status: "saved", rsvp: null });
			expect((await pageOf(guest.code)).rsvp).toBeNull();
			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests[0].rsvp).toBeNull();
			expect(list?.totals.noAnswer).toBe(1);
		});

		it("should succeed when the guest had not answered", async () => {
			const { guest } = await publishedGuest();

			expect(await invitations.cancelRsvp(guest.code)).toEqual({ status: "saved", rsvp: null });
		});
	});

	describe("when RSVPs close", () => {
		// Deadline 10 December 2026, 21:00 in Dhaka = 15:00 UTC.
		const withDeadline = { rsvpDeadline: "2026-12-10T21:00" };

		it.each([
			{ now: "2026-12-10T14:59:59Z", closed: false, case: "a second before the deadline" },
			{ now: "2026-12-10T15:00:00Z", closed: true, case: "at the deadline" },
			{ now: "2026-12-10T15:00:01Z", closed: true, case: "a second after the deadline" }
		])("should be closed=$closed $case", async ({ now, closed }) => {
			const { guest } = await publishedGuest(withDeadline);
			clock = new Date(now);

			const result = await invitations.submitRsvp(guest.code, { attending: true, partySize: 1 });

			expect(result.status).toBe(closed ? "closed" : "saved");
			expect((await pageOf(guest.code)).rsvpClosed).toBe(closed);
		});

		// No deadline: RSVPs close when the event starts, 12 December 2026 at 13:30 in Dhaka = 07:30 UTC.
		it.each([
			{ now: "2026-12-12T07:29:59Z", closed: false, case: "a second before the start" },
			{ now: "2026-12-12T07:30:00Z", closed: true, case: "at the start" },
			{ now: "2026-12-12T07:30:01Z", closed: true, case: "a second after the start" }
		])("should be closed=$closed $case when there is no deadline", async ({ now, closed }) => {
			const { guest } = await publishedGuest();
			clock = new Date(now);

			const result = await invitations.submitRsvp(guest.code, { attending: false, partySize: 0 });

			expect(result.status).toBe(closed ? "closed" : "saved");
			expect((await pageOf(guest.code)).rsvpClosed).toBe(closed);
		});

		it("should keep the answer and refuse to change or cancel it once closed", async () => {
			const { guest } = await publishedGuest(withDeadline);
			await invitations.submitRsvp(guest.code, { attending: true, partySize: 2 });
			clock = new Date("2026-12-11T00:00:00Z");

			const changed = await invitations.submitRsvp(guest.code, { attending: false, partySize: 0 });
			const cancelled = await invitations.cancelRsvp(guest.code);

			expect(changed).toEqual({ status: "closed" });
			expect(cancelled).toEqual({ status: "closed" });
			expect((await pageOf(guest.code)).rsvp).toEqual({ attending: true, partySize: 2 });
		});
	});

	describe("unavailable invitations", () => {
		it("should refuse an RSVP for a draft event's guest", async () => {
			const draft = await invitations.createDraftEvent(host.id, buildEventDetails());
			const added = await invitations.addGuest(host.id, draft.id, buildNewGuest());
			const code = added?.guests[0].code ?? "";

			expect(await invitations.submitRsvp(code, { attending: true, partySize: 1 })).toEqual({
				status: "unavailable"
			});
			expect(await invitations.cancelRsvp(code)).toEqual({ status: "unavailable" });
		});

		it("should refuse an RSVP for a removed guest", async () => {
			const { guest } = await publishedGuest();
			await invitations.removeGuest(host.id, guest.id);

			expect(await invitations.submitRsvp(guest.code, { attending: true, partySize: 1 })).toEqual({
				status: "unavailable"
			});
		});

		it("should return unavailable, not throw, when the guest is removed after opening the page", async () => {
			const { guest } = await publishedGuest();
			await pageOf(guest.code);
			await invitations.removeGuest(host.id, guest.id);

			await expect(
				invitations.submitRsvp(guest.code, { attending: true, partySize: 2 })
			).resolves.toEqual({ status: "unavailable" });
			await expect(invitations.cancelRsvp(guest.code)).resolves.toEqual({ status: "unavailable" });
		});

		it("should return unavailable, not throw, when the event is deleted after the guest opened it", async () => {
			const { eventId, guest } = await publishedGuest();
			await pageOf(guest.code);
			await invitations.deleteEvent(host.id, eventId);

			await expect(
				invitations.submitRsvp(guest.code, { attending: false, partySize: 0 })
			).resolves.toEqual({ status: "unavailable" });
		});

		it.each(["", "short", "A".repeat(22)])(
			"should refuse an RSVP for the unknown code %j",
			async code => {
				expect(await invitations.submitRsvp(code, { attending: true, partySize: 1 })).toEqual({
					status: "unavailable"
				});
				expect(await invitations.cancelRsvp(code)).toEqual({ status: "unavailable" });
			}
		);
	});

	describe("lowering a seat limit", () => {
		it("should keep the RSVP and flag it over the limit on the guest list", async () => {
			const { eventId, guest } = await publishedGuest({ defaultSeatLimit: 4 });
			await invitations.submitRsvp(guest.code, { attending: true, partySize: 4 });

			await invitations.updateGuest(host.id, guest.id, {
				name: guest.name,
				phone: "",
				seatLimit: 2
			});

			const listed = (await invitations.listGuests(host.id, eventId))?.guests[0];
			expect(listed?.rsvp).toMatchObject({ attending: true, partySize: 4 });
			expect(listed?.seatLimit).toBe(2);
			expect(listed?.overLimit).toBe(true);
		});

		it("should flag it when the host lowers the event's default seat limit", async () => {
			const { eventId, guest } = await publishedGuest({ defaultSeatLimit: 3 });
			await invitations.submitRsvp(guest.code, { attending: true, partySize: 3 });

			await invitations.updateEvent(host.id, eventId, buildEventDetails({ defaultSeatLimit: 1 }));

			const listed = (await invitations.listGuests(host.id, eventId))?.guests[0];
			expect(listed?.rsvp?.partySize).toBe(3);
			expect(listed?.overLimit).toBe(true);
		});

		it("should make the guest's next change fit the new limit", async () => {
			const { eventId, guest } = await publishedGuest({ defaultSeatLimit: 4 });
			await invitations.submitRsvp(guest.code, { attending: true, partySize: 4 });
			await invitations.updateGuest(host.id, guest.id, {
				name: guest.name,
				phone: "",
				seatLimit: 2
			});

			const tooMany = await invitations.submitRsvp(guest.code, { attending: true, partySize: 3 });
			const fits = await invitations.submitRsvp(guest.code, { attending: true, partySize: 2 });

			expect(tooMany).toEqual({ status: "party-size", seatLimit: 2 });
			expect(fits.status).toBe("saved");
			expect((await invitations.listGuests(host.id, eventId))?.guests[0].overLimit).toBe(false);
		});
	});

	describe("the guest list", () => {
		it("should show each guest's RSVP and the totals", async () => {
			const created = await invitations.createDraftEvent(
				host.id,
				buildEventDetails({ defaultSeatLimit: 4 })
			);
			const added = await invitations.addGuests(host.id, created.id, [
				buildNewGuest({ name: "Guest A" }),
				buildNewGuest({ name: "Guest B" }),
				buildNewGuest({ name: "Guest C" }),
				buildNewGuest({ name: "Guest D" })
			]);
			await invitations.publishEvent(host.id, created.id);
			const [a, b, c] = added?.guests ?? [];
			await invitations.submitRsvp(a.code, { attending: true, partySize: 3 });
			await invitations.submitRsvp(b.code, { attending: true, partySize: 1 });
			await invitations.submitRsvp(c.code, { attending: false, partySize: 0 });

			const list = await invitations.listGuests(host.id, created.id);

			expect(
				list?.guests.map(entry => [entry.name, entry.rsvp?.attending, entry.rsvp?.partySize])
			).toEqual([
				["Guest A", true, 3],
				["Guest B", true, 1],
				["Guest C", false, 0],
				["Guest D", undefined, undefined]
			]);
			expect(list?.guests[0].rsvp?.updatedAt).toEqual(new Date("2026-12-01T10:00:00Z"));
			expect(list?.totals).toEqual({
				attending: { guests: 2, people: 4 },
				notAttending: 1,
				noAnswer: 1
			});
		});

		it("should not show another host the RSVPs", async () => {
			const { eventId, guest } = await publishedGuest();
			await invitations.submitRsvp(guest.code, { attending: true, partySize: 2 });
			const otherHost = await createHost(testDb.db);

			expect(await invitations.listGuests(otherHost.id, eventId)).toBeNull();
		});
	});

	describe("keeping and removing RSVPs", () => {
		it("should keep RSVPs when the host edits the date, time and venue of a published event", async () => {
			const { eventId, guest } = await publishedGuest();
			await invitations.submitRsvp(guest.code, { attending: true, partySize: 2 });

			await invitations.updateEvent(
				host.id,
				eventId,
				buildEventDetails({
					date: "2026-12-19",
					startTime: "19:00",
					venueName: "Another Sample Hall",
					address: "34 Example Lane, Dhaka"
				})
			);

			expect((await pageOf(guest.code)).rsvp).toEqual({ attending: true, partySize: 2 });
			expect((await invitations.listGuests(host.id, eventId))?.totals.attending).toEqual({
				guests: 1,
				people: 2
			});
		});

		it("should delete the RSVP with the guest, so adding the name again starts with no answer", async () => {
			const { eventId, guest } = await publishedGuest();
			await invitations.submitRsvp(guest.code, { attending: true, partySize: 2 });

			await invitations.removeGuest(host.id, guest.id);

			expect(await testDb.db.select().from(rsvp)).toEqual([]);
			await invitations.addGuest(host.id, eventId, buildNewGuest());
			expect((await invitations.listGuests(host.id, eventId))?.totals).toEqual({
				attending: { guests: 0, people: 0 },
				notAttending: 0,
				noAnswer: 1
			});
		});

		it("should delete the RSVPs with the event", async () => {
			const { eventId, guest } = await publishedGuest();
			await invitations.submitRsvp(guest.code, { attending: true, partySize: 2 });

			await invitations.deleteEvent(host.id, eventId);

			expect(await testDb.db.select().from(rsvp)).toEqual([]);
		});
	});
});
