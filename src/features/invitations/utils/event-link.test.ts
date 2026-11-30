// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { EventDetails } from "@/features/invitations/schemas/event-schemas";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

describe("invitations: event link", () => {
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

	async function draftEvent() {
		return invitations.createDraftEvent(host.id, buildEventDetails(), "green-arch");
	}

	/** A published event in the Green arch design with its event link on. */
	async function publishedEventLink(details: Partial<EventDetails> = {}) {
		const created = await invitations.createDraftEvent(
			host.id,
			buildEventDetails(details),
			"green-arch"
		);
		await invitations.publishEvent(host.id, created.id);
		const link = await invitations.turnOnEventLink(host.id, created.id);
		if (!link?.code) throw new Error("The host should own the event");
		return { eventId: created.id, code: link.code };
	}

	describe("getEventLink", () => {
		it("should be off with no code when the host has never turned it on", async () => {
			const created = await draftEvent();

			const link = await invitations.getEventLink(host.id, created.id);

			expect(link).toEqual({ on: false, code: null, published: false });
		});
	});

	describe("turnOnEventLink", () => {
		it("should create a 22-character random code when turned on the first time", async () => {
			const created = await draftEvent();

			const link = await invitations.turnOnEventLink(host.id, created.id);

			expect(link?.on).toBe(true);
			expect(link?.code).toMatch(/^[A-Za-z0-9_-]{22}$/);
			expect(await invitations.getEventLink(host.id, created.id)).toEqual(link);
		});

		it("should give each event its own code", async () => {
			const first = await draftEvent();
			const second = await draftEvent();

			const firstLink = await invitations.turnOnEventLink(host.id, first.id);
			const secondLink = await invitations.turnOnEventLink(host.id, second.id);

			expect(firstLink?.code).not.toBe(secondLink?.code);
		});

		it("should bring the same address back when turned on again after turning off", async () => {
			const created = await draftEvent();
			const first = await invitations.turnOnEventLink(host.id, created.id);
			await invitations.turnOffEventLink(host.id, created.id);

			const again = await invitations.turnOnEventLink(host.id, created.id);

			expect(again).toEqual({ on: true, code: first?.code, published: false });
		});
	});

	describe("turnOffEventLink", () => {
		it("should turn the link off and keep its code", async () => {
			const created = await draftEvent();
			const on = await invitations.turnOnEventLink(host.id, created.id);

			const off = await invitations.turnOffEventLink(host.id, created.id);

			expect(off).toEqual({ on: false, code: on?.code, published: false });
		});
	});

	describe("resetEventLink", () => {
		it("should replace the code and keep the link on", async () => {
			const created = await draftEvent();
			const before = await invitations.turnOnEventLink(host.id, created.id);

			const after = await invitations.resetEventLink(host.id, created.id);

			expect(after?.on).toBe(true);
			expect(after?.code).toMatch(/^[A-Za-z0-9_-]{22}$/);
			expect(after?.code).not.toBe(before?.code);
		});

		it("should replace the code and keep the link off", async () => {
			const created = await draftEvent();
			const before = await invitations.turnOnEventLink(host.id, created.id);
			await invitations.turnOffEventLink(host.id, created.id);

			const after = await invitations.resetEventLink(host.id, created.id);

			expect(after?.on).toBe(false);
			expect(after?.code).not.toBe(before?.code);
		});
	});

	describe("openEventLink", () => {
		it("should show the card and details with a greeting that names no one", async () => {
			const { code } = await publishedEventLink({ language: "en", title: "Walima dinner" });

			const result = await invitations.openEventLink(code, null);

			expect(result).toMatchObject({
				status: "available",
				page: {
					language: "en",
					designId: "green-arch",
					guestName: null,
					seatLimit: 2,
					rsvp: null,
					rsvpClosed: false,
					calendarUrl: null,
					card: { title: "Walima dinner", venueName: "Sample Community Hall" }
				}
			});
		});

		it("should show the page in the event language", async () => {
			const { code } = await publishedEventLink({ language: "bn" });

			const result = await invitations.openEventLink(code, null);

			expect(result.status === "available" && result.page.language).toBe("bn");
		});

		it("should show RSVPs closed once the event has started and there is no deadline", async () => {
			const { code } = await publishedEventLink();
			clock = new Date("2026-12-12T07:30:00Z");

			const result = await invitations.openEventLink(code, null);

			expect(result.status === "available" && result.page.rsvpClosed).toBe(true);
		});

		it("should be unavailable when the link is off", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.turnOffEventLink(host.id, eventId);

			expect(await invitations.openEventLink(code, null)).toEqual({ status: "unavailable" });
		});

		it("should work again with the same address when turned back on", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.turnOffEventLink(host.id, eventId);
			await invitations.turnOnEventLink(host.id, eventId);

			expect((await invitations.openEventLink(code, null)).status).toBe("available");
		});

		it("should be unavailable at the old address after a reset", async () => {
			const { eventId, code } = await publishedEventLink();

			const reset = await invitations.resetEventLink(host.id, eventId);

			expect(await invitations.openEventLink(code, null)).toEqual({ status: "unavailable" });
			expect((await invitations.openEventLink(reset?.code ?? "", null)).status).toBe("available");
		});

		it("should be unavailable while the event is a draft", async () => {
			const created = await draftEvent();
			const link = await invitations.turnOnEventLink(host.id, created.id);

			expect(await invitations.openEventLink(link?.code ?? "", null)).toEqual({
				status: "unavailable"
			});
		});

		it("should be unavailable once the event is deleted", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.deleteEvent(host.id, eventId);

			expect(await invitations.openEventLink(code, null)).toEqual({ status: "unavailable" });
		});

		it.each(["", "short", "AAAAAAAAAAAAAAAAAAAAAA", "not a code with spaces!!"])(
			"should be unavailable for the code %j",
			async code => {
				expect(await invitations.openEventLink(code, null)).toEqual({ status: "unavailable" });
			}
		);

		it("should show the event's own host a preview", async () => {
			const { code } = await publishedEventLink({ language: "en" });

			const result = await invitations.openEventLink(code, host.id);

			expect(result).toMatchObject({
				status: "available",
				preview: true,
				page: { guestName: null, rsvpClosed: false }
			});
		});

		it.each([
			{ viewer: "a signed-out visitor", signedIn: false },
			{ viewer: "another host", signedIn: true }
		])("should show $viewer the page, not a preview", async ({ signedIn }) => {
			const { code } = await publishedEventLink();
			const viewerId = signedIn ? (await createHost(testDb.db)).id : null;

			const result = await invitations.openEventLink(code, viewerId);

			expect(result).toMatchObject({ status: "available", preview: false });
		});

		it("should be unavailable to the event's own host while the link is off", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.turnOffEventLink(host.id, eventId);

			expect(await invitations.openEventLink(code, host.id)).toEqual({ status: "unavailable" });
		});
	});

	describe("joinEventLink", () => {
		it("should add an attending visitor to the guest list with their own invitation", async () => {
			const { eventId, code } = await publishedEventLink({ language: "en" });

			const result = await invitations.joinEventLink(
				code,
				{
					name: "Karim Ahmed",
					phone: "01711-000000",
					answer: { attending: true, partySize: 2 }
				},
				null
			);

			if (result.status !== "joined") throw new Error(`Expected joined, got ${result.status}`);
			expect(result.code).toMatch(/^[A-Za-z0-9_-]{22}$/);
			expect(await invitations.openInvitation(result.code)).toMatchObject({
				status: "available",
				page: { guestName: "Karim Ahmed", rsvp: { attending: true, partySize: 2 } }
			});
			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests).toHaveLength(1);
			expect(list?.guests[0]).toMatchObject({ name: "Karim Ahmed", phone: "01711-000000" });
		});

		it("should give the new guest the event's seat limit and design, opened now, not sent, joined via the event link", async () => {
			const { eventId, code } = await publishedEventLink({ defaultSeatLimit: 4 });

			await invitations.joinEventLink(
				code,
				{
					name: "Karim Ahmed",
					phone: null,
					answer: { attending: true, partySize: 1 }
				},
				null
			);

			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests[0]).toMatchObject({
				phone: "",
				seatLimitOverride: null,
				seatLimit: 4,
				designId: null,
				openedAt: clock,
				sentAt: null,
				joinedVia: "event-link"
			});
		});

		it("should add a visitor who is not attending with their answer", async () => {
			const { code } = await publishedEventLink();

			const result = await invitations.joinEventLink(
				code,
				{
					name: "Salma",
					phone: null,
					answer: { attending: false, partySize: 0 }
				},
				null
			);

			if (result.status !== "joined") throw new Error(`Expected joined, got ${result.status}`);
			expect(await invitations.openInvitation(result.code)).toMatchObject({
				page: { guestName: "Salma", rsvp: { attending: false, partySize: 0 } }
			});
		});

		it("should add a new guest even when the name matches a guest already on the list", async () => {
			const { eventId, code } = await publishedEventLink();
			const added = await invitations.addGuest(host.id, eventId, { name: "Rahim", phone: "" });

			const result = await invitations.joinEventLink(
				code,
				{
					name: "Rahim",
					phone: null,
					answer: { attending: true, partySize: 1 }
				},
				null
			);

			expect(result).toEqual({ status: "joined", code: expect.any(String) });
			expect(result.status === "joined" && result.code).not.toBe(added?.guests[0]?.code);
			expect((await invitations.listGuests(host.id, eventId))?.guests).toHaveLength(2);
		});

		it.each([
			{ partySize: 0, joined: false, case: "below 1" },
			{ partySize: 1, joined: true, case: "at 1" },
			{ partySize: 2, joined: true, case: "below the seat limit of 3" },
			{ partySize: 3, joined: true, case: "at the seat limit of 3" },
			{ partySize: 4, joined: false, case: "above the seat limit of 3" }
		])(
			"should join=$joined with an attending party size of $partySize ($case)",
			async ({ partySize, joined }) => {
				const { eventId, code } = await publishedEventLink({ defaultSeatLimit: 3 });

				const result = await invitations.joinEventLink(
					code,
					{
						name: "Karim",
						phone: null,
						answer: { attending: true, partySize }
					},
					null
				);

				expect(result).toEqual(
					joined
						? { status: "joined", code: expect.any(String) }
						: { status: "party-size", seatLimit: 3 }
				);
				const list = await invitations.listGuests(host.id, eventId);
				expect(list?.guests).toHaveLength(joined ? 1 : 0);
			}
		);

		it("should refuse a not-attending answer with people in the party", async () => {
			const { code } = await publishedEventLink();

			const result = await invitations.joinEventLink(
				code,
				{
					name: "Karim",
					phone: null,
					// A cast, because the schema rejects this shape, but the module checks it too.
					answer: { attending: false, partySize: 2 } as never
				},
				null
			);

			expect(result).toEqual({ status: "party-size", seatLimit: 2 });
		});

		it.each([
			{ case: "after the RSVP deadline", deadline: "2026-12-05T23:59", at: "2026-12-05T18:00:00Z" },
			{ case: "after the event starts with no deadline", deadline: "", at: "2026-12-12T07:30:00Z" }
		])("should refuse to join $case and add no one", async ({ deadline, at }) => {
			const { eventId, code } = await publishedEventLink({ rsvpDeadline: deadline });
			clock = new Date(at);

			const result = await invitations.joinEventLink(
				code,
				{
					name: "Karim",
					phone: null,
					answer: { attending: true, partySize: 1 }
				},
				null
			);

			expect(result).toEqual({ status: "closed" });
			expect((await invitations.listGuests(host.id, eventId))?.guests).toHaveLength(0);
		});

		it("should let a visitor join just before the RSVP deadline", async () => {
			const { code } = await publishedEventLink({ rsvpDeadline: "2026-12-05T23:59" });
			clock = new Date("2026-12-05T17:58:00Z");

			const result = await invitations.joinEventLink(
				code,
				{
					name: "Karim",
					phone: null,
					answer: { attending: true, partySize: 1 }
				},
				null
			);

			expect(result.status).toBe("joined");
		});

		const visitor = {
			name: "Karim",
			phone: null,
			answer: { attending: true, partySize: 1 }
		} as const;

		it("should refuse to join when the link is off", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.turnOffEventLink(host.id, eventId);

			expect(await invitations.joinEventLink(code, visitor, null)).toEqual({
				status: "unavailable"
			});
		});

		it("should refuse to join at the old address after a reset", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.resetEventLink(host.id, eventId);

			expect(await invitations.joinEventLink(code, visitor, null)).toEqual({
				status: "unavailable"
			});
		});

		it("should refuse to join while the event is a draft", async () => {
			const created = await draftEvent();
			const link = await invitations.turnOnEventLink(host.id, created.id);

			expect(await invitations.joinEventLink(link?.code ?? "", visitor, null)).toEqual({
				status: "unavailable"
			});
		});

		it("should refuse to join once the event is deleted", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.deleteEvent(host.id, eventId);

			expect(await invitations.joinEventLink(code, visitor, null)).toEqual({
				status: "unavailable"
			});
		});

		it.each(["", "short", "AAAAAAAAAAAAAAAAAAAAAA"])(
			"should refuse to join with the code %j",
			async code => {
				expect(await invitations.joinEventLink(code, visitor, null)).toEqual({
					status: "unavailable"
				});
			}
		);

		it("should refuse to add the event's own host and add no one", async () => {
			const { eventId, code } = await publishedEventLink();

			const result = await invitations.joinEventLink(code, visitor, host.id);

			expect(result).toEqual({ status: "preview" });
			expect((await invitations.listGuests(host.id, eventId))?.guests).toHaveLength(0);
		});

		it("should let a host who does not own the event join as a visitor", async () => {
			const { code } = await publishedEventLink();
			const other = await createHost(testDb.db);

			const result = await invitations.joinEventLink(code, visitor, other.id);

			expect(result.status).toBe("joined");
		});

		it.each([
			{ change: "turned off", act: "turnOffEventLink" },
			{ change: "reset", act: "resetEventLink" }
		] as const)(
			"should keep the joined guest's invitation working after the link is $change",
			async ({ act }) => {
				const { eventId, code } = await publishedEventLink();
				const result = await invitations.joinEventLink(code, visitor, null);
				if (result.status !== "joined") throw new Error(`Expected joined, got ${result.status}`);

				await invitations[act](host.id, eventId);

				expect((await invitations.openInvitation(result.code)).status).toBe("available");
				expect(
					await invitations.submitRsvp(result.code, { attending: false, partySize: 0 })
				).toMatchObject({ status: "saved" });
			}
		);

		it("should mark a guest the host adds as joined via the host", async () => {
			const { eventId } = await publishedEventLink();

			await invitations.addGuest(host.id, eventId, { name: "Rahim", phone: "" });

			const list = await invitations.listGuests(host.id, eventId);
			expect(list?.guests[0]?.joinedVia).toBe("host");
		});
	});

	describe("isEventLinkGuest", () => {
		const answer = { attending: true, partySize: 1 } as const;

		async function joinedGuest() {
			const link = await publishedEventLink();
			const result = await invitations.joinEventLink(
				link.code,
				{
					name: "Karim",
					phone: null,
					answer
				},
				null
			);
			if (result.status !== "joined") throw new Error(`Expected joined, got ${result.status}`);
			return { ...link, guestCode: result.code };
		}

		it("should accept the invitation code of a guest who joined through the link", async () => {
			const { code, guestCode } = await joinedGuest();

			expect(await invitations.isEventLinkGuest(code, guestCode)).toBe(true);
		});

		it("should accept the invitation code of a guest the host added", async () => {
			const { eventId, code } = await publishedEventLink();
			const added = await invitations.addGuest(host.id, eventId, { name: "Rahim", phone: "" });

			expect(await invitations.isEventLinkGuest(code, added?.guests[0]?.code ?? "")).toBe(true);
		});

		it("should refuse a guest of another event", async () => {
			const { guestCode } = await joinedGuest();
			const other = await publishedEventLink();

			expect(await invitations.isEventLinkGuest(other.code, guestCode)).toBe(false);
		});

		it("should refuse the old address after a reset", async () => {
			const { eventId, code, guestCode } = await joinedGuest();
			await invitations.resetEventLink(host.id, eventId);

			expect(await invitations.isEventLinkGuest(code, guestCode)).toBe(false);
		});

		it("should refuse once the link is off", async () => {
			const { eventId, code, guestCode } = await joinedGuest();
			await invitations.turnOffEventLink(host.id, eventId);

			expect(await invitations.isEventLinkGuest(code, guestCode)).toBe(false);
		});

		it("should refuse a guest the host removed", async () => {
			const { eventId, code, guestCode } = await joinedGuest();
			const list = await invitations.listGuests(host.id, eventId);
			await invitations.removeGuest(host.id, list?.guests[0]?.id ?? "");

			expect(await invitations.isEventLinkGuest(code, guestCode)).toBe(false);
		});

		it.each(["", "short", "AAAAAAAAAAAAAAAAAAAAAA", "not a code at all, far too long"])(
			"should refuse the invitation code %j",
			async guestCode => {
				const { code } = await joinedGuest();

				expect(await invitations.isEventLinkGuest(code, guestCode)).toBe(false);
			}
		);

		it("should refuse a malformed event link code", async () => {
			const { guestCode } = await joinedGuest();

			expect(await invitations.isEventLinkGuest("short", guestCode)).toBe(false);
		});
	});

	describe("self-joined guests on the guest list", () => {
		it("should count self-joined guests in the attending and not-attending totals", async () => {
			const { eventId, code } = await publishedEventLink({ defaultSeatLimit: 3 });
			await invitations.addGuest(host.id, eventId, { name: "Rahim", phone: "" });
			await invitations.joinEventLink(
				code,
				{
					name: "Karim",
					phone: null,
					answer: { attending: true, partySize: 3 }
				},
				null
			);
			await invitations.joinEventLink(
				code,
				{
					name: "Salma",
					phone: null,
					answer: { attending: false, partySize: 0 }
				},
				null
			);

			const list = await invitations.listGuests(host.id, eventId);

			expect(list?.totals).toEqual({
				attending: { guests: 1, people: 3 },
				notAttending: 1,
				noAnswer: 1
			});
		});

		it("should mark each exported row with how the guest joined", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.addGuest(host.id, eventId, { name: "Rahim", phone: "" });
			await invitations.joinEventLink(
				code,
				{
					name: "Karim",
					phone: null,
					answer: { attending: true, partySize: 1 }
				},
				null
			);

			const exported = await invitations.exportGuests(host.id, eventId);

			expect(exported?.rows.map(row => [row.name, row.joinedVia])).toEqual([
				["Rahim", "host"],
				["Karim", "event-link"]
			]);
		});
	});

	describe("another host's event", () => {
		it.each([
			{ operation: "getEventLink" },
			{ operation: "turnOnEventLink" },
			{ operation: "turnOffEventLink" },
			{ operation: "resetEventLink" }
		] as const)("should refuse $operation and change nothing", async ({ operation }) => {
			const created = await draftEvent();
			const on = await invitations.turnOnEventLink(host.id, created.id);
			const otherHost = await createHost(testDb.db);

			const result = await invitations[operation](otherHost.id, created.id);

			expect(result).toBeNull();
			expect(await invitations.getEventLink(host.id, created.id)).toEqual(on);
		});

		it.each(["", "not-a-uuid", "00000000-0000-4000-8000-000000000000"])(
			"should treat the event id %j as missing",
			async eventId => {
				expect(await invitations.turnOnEventLink(host.id, eventId)).toBeNull();
			}
		);
	});
});
