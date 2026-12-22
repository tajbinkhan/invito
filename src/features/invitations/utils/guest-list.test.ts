// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { buildNewGuest, buildNewGuests } from "../../../../test/factories/guest.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { pastedGuestsSchema } from "@/features/invitations/schemas/guest-schemas";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

const missingId = "00000000-0000-4000-8000-000000000000";

describe("invitations: guest list", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;
	let eventId: string;

	beforeEach(async () => {
		testDb = await createTestDb();
		invitations = createInvitations(testDb.db);
		host = await createHost(testDb.db);
		const created = await invitations.createDraftEvent(
			host.id,
			buildEventDetails({ defaultSeatLimit: 2 })
		);
		eventId = created.id;
	});

	afterEach(async () => {
		await testDb.close();
	});

	async function addOne(name = "Rahim Uddin") {
		const result = await invitations.addGuest(host.id, eventId, buildNewGuest({ name }));
		if (!result) throw new Error("The host should own the event");
		return result.guests[0];
	}

	async function addMany(count: number) {
		const result = await invitations.addGuests(host.id, eventId, buildNewGuests(count));
		if (!result) throw new Error("The host should own the event");
		return result.guests;
	}

	describe("addGuest", () => {
		it("should add the guest to the event's guest list with the event's seat limit", async () => {
			await invitations.addGuest(host.id, eventId, buildNewGuest({ phone: "01711-223344" }));

			const list = await invitations.listGuests(host.id, eventId);

			expect(list?.guests).toEqual([
				expect.objectContaining({
					name: "Rahim Uddin",
					phone: "01711-223344",
					seatLimit: 2,
					seatLimitOverride: null,
					sentAt: null,
					remindedAt: null,
					openedAt: null,
					hasDuplicateName: false
				})
			]);
		});

		it("should give the guest a 22-character base64url invitation code", async () => {
			const added = await addOne();

			expect(added.code).toMatch(/^[A-Za-z0-9_-]{22}$/);
		});

		it("should warn when the name is already on the list, and still add the guest", async () => {
			await addOne("Rahim Uddin");

			const result = await invitations.addGuest(
				host.id,
				eventId,
				buildNewGuest({ name: "rahim  uddin" })
			);

			expect(result?.duplicateNames).toEqual(["rahim  uddin"]);
			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests.map(entry => [entry.name, entry.hasDuplicateName])).toEqual([
				["Rahim Uddin", true],
				["rahim  uddin", true]
			]);
		});

		it("should not warn when the same name is on another event's list", async () => {
			const otherEvent = await invitations.createDraftEvent(host.id, buildEventDetails());
			await invitations.addGuest(host.id, otherEvent.id, buildNewGuest({ name: "Rahim Uddin" }));

			const result = await invitations.addGuest(
				host.id,
				eventId,
				buildNewGuest({ name: "Rahim Uddin" })
			);

			expect(result?.duplicateNames).toEqual([]);
		});
	});

	describe("addGuests (pasted list)", () => {
		it("should add a guest for every pasted line, in order, with each line's phone", async () => {
			const { guests } = pastedGuestsSchema.parse({
				text: "1. Rahim Uddin 01711-223344\nSelina Begum\n\nKarim Mia, +880 1811 000000"
			});

			const result = await invitations.addGuests(host.id, eventId, guests);

			expect(result?.duplicateNames).toEqual([]);
			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests.map(({ name, phone }) => ({ name, phone }))).toEqual([
				{ name: "Rahim Uddin", phone: "01711-223344" },
				{ name: "Selina Begum", phone: "" },
				{ name: "Karim Mia", phone: "+880 1811 000000" }
			]);
		});

		it("should add repeated names and name each repeat once in the warnings", async () => {
			await addOne("Karim Mia");
			const { guests } = pastedGuestsSchema.parse({
				text: "Rahim Uddin\nSelina Begum\nRAHIM UDDIN\nKarim Mia\nRahim Uddin"
			});

			const result = await invitations.addGuests(host.id, eventId, guests);

			expect(result?.guests).toHaveLength(5);
			expect(result?.duplicateNames).toEqual(["Rahim Uddin", "Karim Mia"]);
			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests.filter(entry => entry.hasDuplicateName).map(entry => entry.name)).toEqual(
				["Karim Mia", "Rahim Uddin", "RAHIM UDDIN", "Karim Mia", "Rahim Uddin"]
			);
		});

		it("should give every guest a different invitation code", async () => {
			const added = await addMany(200);

			expect(new Set(added.map(entry => entry.code)).size).toBe(200);
		});

		it("should add nothing when the list is empty", async () => {
			expect(await invitations.addGuests(host.id, eventId, [])).toEqual({
				guests: [],
				duplicateNames: []
			});
			expect((await invitations.listGuests(host.id, eventId))?.guests).toEqual([]);
		});
	});

	describe("seat limits", () => {
		it("should use the guest's own seat limit instead of the event default", async () => {
			const [first] = await addMany(2);

			await invitations.updateGuest(host.id, first.id, {
				name: first.name,
				phone: "",
				seatLimit: 6
			});

			const list = await invitations.listGuests(host.id, eventId);
			expect(
				list?.guests.map(({ seatLimit, seatLimitOverride }) => ({ seatLimit, seatLimitOverride }))
			).toEqual([
				{ seatLimit: 6, seatLimitOverride: 6 },
				{ seatLimit: 2, seatLimitOverride: null }
			]);
		});

		it("should follow a changed event default for guests without their own limit", async () => {
			const [first] = await addMany(2);
			await invitations.updateGuest(host.id, first.id, {
				name: first.name,
				phone: "",
				seatLimit: 1
			});

			await invitations.updateEvent(host.id, eventId, buildEventDetails({ defaultSeatLimit: 4 }));

			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.defaultSeatLimit).toBe(4);
			expect(list?.guests.map(entry => entry.seatLimit)).toEqual([1, 4]);
		});

		it("should go back to the event default when the guest's own limit is cleared", async () => {
			const added = await addOne();
			await invitations.updateGuest(host.id, added.id, {
				name: added.name,
				phone: "",
				seatLimit: 6
			});

			const updated = await invitations.updateGuest(host.id, added.id, {
				name: added.name,
				phone: "",
				seatLimit: null
			});

			expect(updated).toMatchObject({ seatLimit: 2, seatLimitOverride: null });
		});
	});

	describe("guest designs", () => {
		it("should give a new guest no design of their own and report the event's design", async () => {
			await addOne();

			const list = await invitations.listGuests(host.id, eventId);

			expect(list?.eventDesignId).toBe("red-and-gold");
			expect(list?.guests[0].designId).toBeNull();
		});

		it("should give one added guest the design chosen for them", async () => {
			await invitations.addGuest(host.id, eventId, buildNewGuest(), "green-arch");

			const list = await invitations.listGuests(host.id, eventId);

			expect(list?.guests[0].designId).toBe("green-arch");
		});

		it("should give every guest of a pasted list the design chosen for the list", async () => {
			await invitations.addGuests(host.id, eventId, buildNewGuests(3), "jamdani");

			const list = await invitations.listGuests(host.id, eventId);

			expect(list?.guests.map(entry => entry.designId)).toEqual(["jamdani", "jamdani", "jamdani"]);
		});

		it.each([
			["set", null, "navy-jali", "navy-jali"],
			["changed", "green-arch", "navy-jali", "navy-jali"],
			["cleared", "green-arch", null, null]
		] as const)(
			"should save the guest's design when it is %s",
			async (_label, before, after, expected) => {
				const result = await invitations.addGuest(host.id, eventId, buildNewGuest(), before);
				if (!result) throw new Error("The host should own the event");
				const added = result.guests[0];

				const updated = await invitations.updateGuest(host.id, added.id, {
					name: added.name,
					phone: added.phone,
					seatLimit: null,
					designId: after
				});

				expect(updated?.designId).toBe(expected);
			}
		);

		it("should keep the guest's design when an edit leaves the design out", async () => {
			const result = await invitations.addGuest(host.id, eventId, buildNewGuest(), "green-arch");
			if (!result) throw new Error("The host should own the event");
			const added = result.guests[0];

			const updated = await invitations.updateGuest(host.id, added.id, {
				name: "New Name",
				phone: added.phone,
				seatLimit: null
			});

			expect(updated?.designId).toBe("green-arch");
		});

		it("should keep a guest's own design when the event's design changes", async () => {
			await invitations.addGuest(host.id, eventId, buildNewGuest({ name: "Own" }), "green-arch");
			await addOne("Default");

			await invitations.changeDesign(host.id, eventId, "jamdani");
			const list = await invitations.listGuests(host.id, eventId);

			expect(list?.eventDesignId).toBe("jamdani");
			expect(list?.guests.map(entry => [entry.name, entry.designId])).toEqual([
				["Own", "green-arch"],
				["Default", null]
			]);
		});
	});

	describe("updateGuest", () => {
		it("should save the new name and phone number and keep the invitation code", async () => {
			const result = await invitations.addGuest(
				host.id,
				eventId,
				buildNewGuest({ phone: "01711223344" })
			);
			const added = result?.guests[0];
			if (!added) throw new Error("The guest should be added");

			const updated = await invitations.updateGuest(host.id, added.id, {
				name: "Rahim Uddin Ahmed",
				phone: "",
				seatLimit: null
			});

			expect(updated).toMatchObject({
				id: added.id,
				name: "Rahim Uddin Ahmed",
				phone: "",
				code: added.code
			});
			expect((await invitations.listGuests(host.id, eventId))?.guests).toEqual([updated]);
		});

		it("should flag a repeated name after a rename", async () => {
			const [first, second] = await addMany(2);

			const updated = await invitations.updateGuest(host.id, second.id, {
				name: first.name,
				phone: "",
				seatLimit: null
			});

			expect(updated?.hasDuplicateName).toBe(true);
		});

		it.each([missingId, "not-a-uuid"])("should return null when the guest id is %j", async id => {
			expect(
				await invitations.updateGuest(host.id, id, { name: "X", phone: "", seatLimit: null })
			).toBeNull();
		});
	});

	describe("removeGuest", () => {
		it("should take the guest off the list", async () => {
			const [first, second] = await addMany(2);

			expect(await invitations.removeGuest(host.id, first.id)).toBe(true);

			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests.map(entry => entry.id)).toEqual([second.id]);
		});

		it("should clear the duplicate flag when one of two same-named guests is removed", async () => {
			const first = await addOne();
			await addOne();

			await invitations.removeGuest(host.id, first.id);

			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests.map(entry => entry.hasDuplicateName)).toEqual([false]);
		});

		it.each([missingId, "not-a-uuid"])("should return false when the guest id is %j", async id => {
			expect(await invitations.removeGuest(host.id, id)).toBe(false);
		});
	});

	describe("listGuests", () => {
		it("should return an empty list with zero totals when the event has no guests", async () => {
			expect(await invitations.listGuests(host.id, eventId)).toEqual({
				eventId,
				defaultSeatLimit: 2,
				eventDesignId: "red-and-gold",
				startsAt: new Date("2026-12-12T07:30:00Z"),
				timeZone: "Asia/Dhaka",
				rsvpDeadline: null,
				guests: [],
				totals: { attending: { guests: 0, people: 0 }, notAttending: 0, noAnswer: 0 }
			});
		});

		it.each([missingId, "not-a-uuid", ""])(
			"should return null when the event id is %j",
			async id => {
				expect(await invitations.listGuests(host.id, id)).toBeNull();
			}
		);
	});

	describe("exportGuests", () => {
		beforeEach(() => {
			invitations = createInvitations(testDb.db, { now: () => new Date("2026-12-01T10:00:00Z") });
		});

		it("should return the event title and no rows when the event has no guests", async () => {
			expect(await invitations.exportGuests(host.id, eventId)).toEqual({
				eventTitle: buildEventDetails().title,
				rows: []
			});
		});

		it("should return one row per guest in the order added, with sent, reminded, opened, RSVP and seat limit", async () => {
			const added = await invitations.addGuests(host.id, eventId, [
				buildNewGuest({ name: "Coming Guest", phone: "01711-223344" }),
				buildNewGuest({ name: "Declined Guest" }),
				buildNewGuest({ name: "Silent Guest" })
			]);
			if (!added) throw new Error("The host should own the event");
			const [coming, declined] = added.guests;
			await invitations.updateGuest(host.id, coming.id, {
				name: coming.name,
				phone: coming.phone,
				seatLimit: 4
			});
			await invitations.updateGuest(host.id, declined.id, {
				name: declined.name,
				phone: declined.phone,
				seatLimit: null,
				designId: "navy-jali"
			});
			await invitations.publishEvent(host.id, eventId);
			await invitations.markSent(host.id, coming.id);
			await invitations.markReminded(host.id, coming.id);
			await invitations.recordOpened(coming.code, null);
			await invitations.recordOpened(declined.code, null);
			await invitations.submitRsvp(coming.code, { attending: true, partySize: 3 });
			await invitations.submitRsvp(declined.code, { attending: false, partySize: 0 });

			const result = await invitations.exportGuests(host.id, eventId);

			expect(result?.rows).toEqual([
				{
					name: "Coming Guest",
					phone: "01711-223344",
					sent: true,
					reminded: true,
					opened: true,
					rsvp: "Coming",
					partySize: 3,
					seatLimit: 4,
					design: "Red and gold",
					joinedVia: "host"
				},
				{
					name: "Declined Guest",
					phone: "",
					sent: false,
					reminded: false,
					opened: true,
					rsvp: "Not coming",
					partySize: 0,
					seatLimit: 2,
					design: "Navy jali",
					joinedVia: "host"
				},
				{
					name: "Silent Guest",
					phone: "",
					sent: false,
					reminded: false,
					opened: false,
					rsvp: "No answer",
					partySize: null,
					seatLimit: 2,
					design: "Red and gold",
					joinedVia: "host"
				}
			]);
		});

		it.each([missingId, "not-a-uuid", ""])(
			"should return null when the event id is %j",
			async id => {
				expect(await invitations.exportGuests(host.id, id)).toBeNull();
			}
		);
	});

	describe("host ownership", () => {
		let otherHost: TestHost;
		let guestId: string;

		beforeEach(async () => {
			otherHost = await createHost(testDb.db);
			guestId = (await addOne()).id;
		});

		it("should refuse to export another host's guest list", async () => {
			expect(await invitations.exportGuests(otherHost.id, eventId)).toBeNull();
		});

		it("should refuse to add guests to another host's event", async () => {
			expect(await invitations.addGuest(otherHost.id, eventId, buildNewGuest())).toBeNull();
			expect(await invitations.addGuests(otherHost.id, eventId, buildNewGuests(3))).toBeNull();

			expect((await invitations.listGuests(host.id, eventId))?.guests).toHaveLength(1);
		});

		it("should not show another host's guest list", async () => {
			expect(await invitations.listGuests(otherHost.id, eventId)).toBeNull();
		});

		it("should refuse to edit another host's guest and leave it as it was", async () => {
			const result = await invitations.updateGuest(otherHost.id, guestId, {
				name: "Taken over",
				phone: "",
				seatLimit: 50
			});

			expect(result).toBeNull();
			expect((await invitations.listGuests(host.id, eventId))?.guests[0]).toMatchObject({
				name: "Rahim Uddin",
				seatLimit: 2
			});
		});

		it("should refuse to remove another host's guest", async () => {
			expect(await invitations.removeGuest(otherHost.id, guestId)).toBe(false);

			expect((await invitations.listGuests(host.id, eventId))?.guests).toHaveLength(1);
		});
	});
});
