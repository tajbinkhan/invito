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

		it("should show the card and details with a greeting that names no one", async () => {
			const { code } = await publishedEventLink({ language: "en", title: "Walima dinner" });

			const result = await invitations.openEventLink(code);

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

			const result = await invitations.openEventLink(code);

			expect(result.status === "available" && result.page.language).toBe("bn");
		});

		it("should show RSVPs closed once the event has started and there is no deadline", async () => {
			const { code } = await publishedEventLink();
			clock = new Date("2026-12-12T07:30:00Z");

			const result = await invitations.openEventLink(code);

			expect(result.status === "available" && result.page.rsvpClosed).toBe(true);
		});

		it("should be unavailable when the link is off", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.turnOffEventLink(host.id, eventId);

			expect(await invitations.openEventLink(code)).toEqual({ status: "unavailable" });
		});

		it("should work again with the same address when turned back on", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.turnOffEventLink(host.id, eventId);
			await invitations.turnOnEventLink(host.id, eventId);

			expect((await invitations.openEventLink(code)).status).toBe("available");
		});

		it("should be unavailable at the old address after a reset", async () => {
			const { eventId, code } = await publishedEventLink();

			const reset = await invitations.resetEventLink(host.id, eventId);

			expect(await invitations.openEventLink(code)).toEqual({ status: "unavailable" });
			expect((await invitations.openEventLink(reset?.code ?? "")).status).toBe("available");
		});

		it("should be unavailable while the event is a draft", async () => {
			const created = await draftEvent();
			const link = await invitations.turnOnEventLink(host.id, created.id);

			expect(await invitations.openEventLink(link?.code ?? "")).toEqual({
				status: "unavailable"
			});
		});

		it("should be unavailable once the event is deleted", async () => {
			const { eventId, code } = await publishedEventLink();
			await invitations.deleteEvent(host.id, eventId);

			expect(await invitations.openEventLink(code)).toEqual({ status: "unavailable" });
		});

		it.each(["", "short", "AAAAAAAAAAAAAAAAAAAAAA", "not a code with spaces!!"])(
			"should be unavailable for the code %j",
			async code => {
				expect(await invitations.openEventLink(code)).toEqual({ status: "unavailable" });
			}
		);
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
