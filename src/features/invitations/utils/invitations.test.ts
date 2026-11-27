// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { buildEventDetails, buildHonorees } from "../../../../test/factories/event-details.factory";
import { buildNewGuest } from "../../../../test/factories/guest.factory";
import { type TestHost, createHost } from "../../../../test/factories/host.factory";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { guest, inviter } from "@/lib/db/schema";

import { eventLanguages } from "@/features/card-content/types/event-language";
import { eventTypes } from "@/features/card-content/types/event-type";
import { type Invitations, createInvitations } from "@/features/invitations/utils/invitations";

describe("invitations", () => {
	let testDb: TestDb;
	let invitations: Invitations;
	let host: TestHost;

	beforeEach(async () => {
		testDb = await createTestDb();
		invitations = createInvitations(testDb.db);
		host = await createHost(testDb.db);
	});

	afterEach(async () => {
		await testDb.close();
	});

	describe("createDraftEvent", () => {
		it("should save a draft in the chosen design when a host creates an event", async () => {
			const details = buildEventDetails();

			const created = await invitations.createDraftEvent(host.id, details, "blush-florals");

			expect(created).toMatchObject({ status: "draft", designId: "blush-florals", details });
			expect(await invitations.getEvent(host.id, created.id)).toEqual(created);
		});

		it("should keep the inviters in the order the host entered them", async () => {
			const inviters = [
				{ name: "Karim Ahmed", relation: "Groom's father", phone: "01700-000000" },
				{ name: "Salma Ahmed", relation: "", phone: "" },
				{ name: "Abdul Islam", relation: "Bride's father", phone: "+8801800000000" }
			];

			const created = await invitations.createDraftEvent(host.id, buildEventDetails({ inviters }));

			const read = await invitations.getEvent(host.id, created.id);
			expect(read?.details.inviters).toEqual(inviters);
		});

		it("should keep the optional fields when the host fills them in", async () => {
			const details = buildEventDetails({
				mapsUrl: "https://maps.app.goo.gl/abc123",
				note: "Please do not bring gifts.",
				bengaliDate: "২৮ অগ্রহায়ণ ১৪৩৩",
				rsvpDeadline: "2026-12-05T20:00",
				bismillah: false
			});

			const created = await invitations.createDraftEvent(host.id, details);

			expect((await invitations.getEvent(host.id, created.id))?.details).toEqual(details);
		});

		it("should store the start as an instant in the event's time zone", async () => {
			await invitations.createDraftEvent(
				host.id,
				buildEventDetails({ date: "2026-07-15", startTime: "18:00", timeZone: "Europe/London" })
			);

			const [summary] = await invitations.listEvents(host.id);
			expect(summary.startsAt.toISOString()).toBe("2026-07-15T17:00:00.000Z");
			expect(summary.timeZone).toBe("Europe/London");
		});

		it("should list a draft for every event type in Bengali and in English", async () => {
			const combinations = eventTypes.flatMap(eventType =>
				eventLanguages.map(language => ({ eventType, language }))
			);

			for (const { eventType, language } of combinations) {
				await invitations.createDraftEvent(
					host.id,
					buildEventDetails({
						eventType,
						language,
						honorees: buildHonorees(eventType),
						title: `${eventType} in ${language}`
					})
				);
			}

			const listed = await invitations.listEvents(host.id);
			expect(listed).toHaveLength(combinations.length);
			expect(
				listed.map(({ eventType, language, status, title }) => ({
					eventType,
					language,
					status,
					title
				}))
			).toEqual(
				expect.arrayContaining(
					combinations.map(({ eventType, language }) => ({
						eventType,
						language,
						status: "draft",
						title: `${eventType} in ${language}`
					}))
				)
			);
		});
	});

	describe("listEvents", () => {
		it("should return an empty list when the host has no events", async () => {
			expect(await invitations.listEvents(host.id)).toEqual([]);
		});

		it("should list only the host's own events, newest first", async () => {
			const otherHost = await createHost(testDb.db);
			const first = await invitations.createDraftEvent(
				host.id,
				buildEventDetails({ title: "First" })
			);
			await invitations.createDraftEvent(otherHost.id, buildEventDetails({ title: "Not mine" }));
			const second = await invitations.createDraftEvent(
				host.id,
				buildEventDetails({ title: "Second" })
			);

			const listed = await invitations.listEvents(host.id);

			expect(listed.map(event => event.id)).toEqual([second.id, first.id]);
		});
	});

	describe("getEvent", () => {
		it("should return null when another host asks for the event", async () => {
			const otherHost = await createHost(testDb.db);
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());

			expect(await invitations.getEvent(otherHost.id, created.id)).toBeNull();
		});

		it.each(["00000000-0000-4000-8000-000000000000", "not-a-uuid", ""])(
			"should return null when the event id is %j",
			async eventId => {
				expect(await invitations.getEvent(host.id, eventId)).toBeNull();
			}
		);
	});

	describe("updateEvent", () => {
		it("should save the new details and inviters when the host edits a draft", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());
			const edited = buildEventDetails({
				title: "Edited title",
				venueName: "Another Hall",
				inviters: [{ name: "Salma Ahmed", relation: "Groom's mother", phone: "" }]
			});

			const updated = await invitations.updateEvent(host.id, created.id, edited);

			expect(updated).toMatchObject({ id: created.id, status: "draft", details: edited });
			expect((await invitations.getEvent(host.id, created.id))?.details).toEqual(edited);
		});

		it("should change the honorees when the host switches the event type", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());
			const edited = buildEventDetails({
				eventType: "birthday",
				honorees: { type: "birthday", name: "Tania" }
			});

			const updated = await invitations.updateEvent(host.id, created.id, edited);

			expect(updated?.details.honorees).toEqual({ type: "birthday", name: "Tania" });
		});

		it("should refuse and leave the event as it was when another host edits it", async () => {
			const otherHost = await createHost(testDb.db);
			const details = buildEventDetails();
			const created = await invitations.createDraftEvent(host.id, details);

			const result = await invitations.updateEvent(
				otherHost.id,
				created.id,
				buildEventDetails({ title: "Taken over", inviters: [] })
			);

			expect(result).toBeNull();
			expect((await invitations.getEvent(host.id, created.id))?.details).toEqual(details);
		});

		it("should return null when the event does not exist", async () => {
			const result = await invitations.updateEvent(
				host.id,
				"00000000-0000-4000-8000-000000000000",
				buildEventDetails()
			);

			expect(result).toBeNull();
		});
	});

	describe("changeDesign", () => {
		it("should switch the event to the new design and keep its details when the host changes it", async () => {
			const details = buildEventDetails();
			const created = await invitations.createDraftEvent(host.id, details);

			const changed = await invitations.changeDesign(host.id, created.id, "navy-jali");

			expect(changed).toMatchObject({ id: created.id, designId: "navy-jali", details });
			expect((await invitations.getEvent(host.id, created.id))?.designId).toBe("navy-jali");
			const [summary] = await invitations.listEvents(host.id);
			expect(summary.designId).toBe("navy-jali");
		});

		it("should refuse and keep the design when another host changes it", async () => {
			const otherHost = await createHost(testDb.db);
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());

			const result = await invitations.changeDesign(otherHost.id, created.id, "jamdani");

			expect(result).toBeNull();
			expect((await invitations.getEvent(host.id, created.id))?.designId).toBe("red-and-gold");
		});

		it.each(["00000000-0000-4000-8000-000000000000", "not-a-uuid"])(
			"should return null when the event id is %j",
			async eventId => {
				expect(await invitations.changeDesign(host.id, eventId, "jamdani")).toBeNull();
			}
		);
	});

	describe("deleteEvent", () => {
		it("should remove the event from the host's list and its inviters and guests", async () => {
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());
			await invitations.addGuest(host.id, created.id, buildNewGuest());

			const deleted = await invitations.deleteEvent(host.id, created.id);

			expect(deleted).toBe(true);
			expect(await invitations.getEvent(host.id, created.id)).toBeNull();
			expect(await invitations.listEvents(host.id)).toEqual([]);
			expect(await testDb.db.select().from(inviter)).toEqual([]);
			expect(await testDb.db.select().from(guest)).toEqual([]);
		});

		it("should leave the host's other events alone", async () => {
			const doomed = await invitations.createDraftEvent(host.id, buildEventDetails());
			const kept = await invitations.createDraftEvent(host.id, buildEventDetails());

			await invitations.deleteEvent(host.id, doomed.id);

			expect((await invitations.listEvents(host.id)).map(entry => entry.id)).toEqual([kept.id]);
		});

		it("should refuse and delete nothing when another host deletes it", async () => {
			const otherHost = await createHost(testDb.db);
			const created = await invitations.createDraftEvent(host.id, buildEventDetails());
			await invitations.addGuest(host.id, created.id, buildNewGuest());

			const deleted = await invitations.deleteEvent(otherHost.id, created.id);

			expect(deleted).toBe(false);
			expect(await invitations.getEvent(host.id, created.id)).not.toBeNull();
			expect(await testDb.db.select().from(guest)).toHaveLength(1);
		});

		it.each(["00000000-0000-4000-8000-000000000000", "not-a-uuid"])(
			"should return false when the event id is %j",
			async eventId => {
				expect(await invitations.deleteEvent(host.id, eventId)).toBe(false);
			}
		);
	});
});
