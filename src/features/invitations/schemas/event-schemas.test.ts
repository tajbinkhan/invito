import { describe, expect, it } from "vitest";

import { eventTypes } from "@/features/card-content/types/event-type";
import { eventDetailsSchema } from "@/features/invitations/schemas/event-schemas";

import { buildEventDetails, buildHonorees } from "../../../../test/factories/event-details.factory";

function firstIssue(input: unknown) {
	const result = eventDetailsSchema.safeParse(input);
	if (result.success) return null;
	const issue = result.error.issues[0];
	return { path: issue.path.join("."), message: issue.message };
}

describe("eventDetailsSchema", () => {
	it.each(eventTypes)("should accept valid details when the event type is %s", eventType => {
		const input = buildEventDetails({ eventType, honorees: buildHonorees(eventType) });

		expect(eventDetailsSchema.safeParse(input).success).toBe(true);
	});

	it("should trim text fields when they have surrounding spaces", () => {
		const result = eventDetailsSchema.parse(buildEventDetails({ title: "  Walima  " }));

		expect(result.title).toBe("Walima");
	});

	it.each([
		{ field: "title", value: "  ", path: "title", message: "Enter a title" },
		{ field: "title", value: "x".repeat(121), path: "title", message: "Use at most 120 characters" },
		{ field: "greeting", value: "", path: "greeting", message: "Enter a greeting" },
		{ field: "date", value: "", path: "date", message: "Pick the date" },
		{ field: "date", value: "2026-02-30", path: "date", message: "Pick the date" },
		{ field: "startTime", value: "", path: "startTime", message: "Pick the start time" },
		{ field: "timeZone", value: "Mars/Olympus", path: "timeZone", message: "Pick a time zone" },
		{ field: "venueName", value: "", path: "venueName", message: "Enter the venue name" },
		{ field: "address", value: "", path: "address", message: "Enter the address" },
		{ field: "mapsUrl", value: "maps", path: "mapsUrl", message: "Enter a full link starting with https://" },
		{ field: "mapsUrl", value: "javascript:alert(1)", path: "mapsUrl", message: "Enter a full link starting with https://" },
		{ field: "inviters", value: [], path: "inviters", message: "Add at least one inviter" },
		{ field: "note", value: "x".repeat(401), path: "note", message: "Use at most 400 characters" },
		{ field: "rsvpDeadline", value: "soon", path: "rsvpDeadline", message: "Pick a date and time, or leave it empty" },
		{ field: "defaultSeatLimit", value: undefined, path: "defaultSeatLimit", message: "Enter a seat limit" },
		{ field: "defaultSeatLimit", value: 0, path: "defaultSeatLimit", message: "Allow at least 1 seat" },
		{ field: "defaultSeatLimit", value: 51, path: "defaultSeatLimit", message: "Use at most 50 seats" },
		{ field: "defaultSeatLimit", value: 1.5, path: "defaultSeatLimit", message: "Use a whole number" }
	])("should reject $field when it is $value", ({ field, value, path, message }) => {
		expect(firstIssue({ ...buildEventDetails(), [field]: value })).toEqual({ path, message });
	});

	it.each([
		{ seats: 1, valid: true },
		{ seats: 50, valid: true }
	])("should accept a seat limit of $seats", ({ seats, valid }) => {
		expect(eventDetailsSchema.safeParse(buildEventDetails({ defaultSeatLimit: seats })).success).toBe(
			valid
		);
	});

	it("should accept an https maps link", () => {
		const input = buildEventDetails({ mapsUrl: "https://maps.app.goo.gl/abc123" });

		expect(eventDetailsSchema.safeParse(input).success).toBe(true);
	});

	it.each([
		{ deadline: "2026-12-12T13:29", valid: true },
		{ deadline: "2026-12-12T13:30", valid: false },
		{ deadline: "2026-12-13T09:00", valid: false }
	])("should be $valid when the RSVP deadline is $deadline and the event starts 2026-12-12 13:30", ({ deadline, valid }) => {
		const result = eventDetailsSchema.safeParse(buildEventDetails({ rsvpDeadline: deadline }));

		expect(result.success).toBe(valid);
		if (!result.success) {
			expect(result.error.issues[0]).toMatchObject({
				path: ["rsvpDeadline"],
				message: "Set the deadline before the event starts"
			});
		}
	});

	it.each([
		{ path: "inviters.0.name", inviters: [{ name: "", relation: "", phone: "" }], message: "Enter the inviter's name" },
		{ path: "inviters.0.phone", inviters: [{ name: "Karim", relation: "", phone: "call me" }], message: "Enter a valid phone number" }
	])("should reject an inviter when $path is wrong", ({ path, inviters, message }) => {
		expect(firstIssue({ ...buildEventDetails(), inviters })).toEqual({ path, message });
	});

	it("should reject honorees that belong to another event type", () => {
		const input = buildEventDetails({ eventType: "birthday", honorees: buildHonorees("walima") });

		expect(firstIssue(input)).toEqual({
			path: "honorees",
			message: "The honorees do not match the event type"
		});
	});

	it.each([
		{
			label: "the groom's name is empty",
			honorees: { type: "wedding", groom: { name: "", parents: "" }, bride: { name: "Nadia", parents: "" } },
			path: "honorees.groom.name",
			message: "Enter the groom's name"
		},
		{
			label: "the bride's name is empty",
			honorees: { type: "wedding", groom: { name: "Rafiq", parents: "" }, bride: { name: "", parents: "" } },
			path: "honorees.bride.name",
			message: "Enter the bride's name"
		}
	])("should reject wedding honorees when $label", ({ honorees, path, message }) => {
		expect(firstIssue({ ...buildEventDetails({ eventType: "wedding" }), honorees })).toEqual({
			path,
			message
		});
	});

	it.each([
		{ years: undefined, message: "Enter the number of years" },
		{ years: 0, message: "Use at least 1 year" },
		{ years: 101, message: "Use at most 100 years" }
	])("should reject anniversary years when they are $years", ({ years, message }) => {
		const input = {
			...buildEventDetails({ eventType: "anniversary" }),
			honorees: { type: "anniversary", partnerOne: "Selim", partnerTwo: "Rina", years }
		};

		expect(firstIssue(input)).toEqual({ path: "honorees.years", message });
	});

	it.each([
		{ age: undefined, valid: true },
		{ age: 1, valid: true },
		{ age: 0, valid: false },
		{ age: 151, valid: false }
	])("should be $valid when a birthday age is $age", ({ age, valid }) => {
		const input = {
			...buildEventDetails({ eventType: "birthday" }),
			honorees: { type: "birthday", name: "Tania", age }
		};

		expect(eventDetailsSchema.safeParse(input).success).toBe(valid);
	});

	it("should reject a birthday without the person's name", () => {
		const input = {
			...buildEventDetails({ eventType: "birthday" }),
			honorees: { type: "birthday", name: " " }
		};

		expect(firstIssue(input)).toEqual({ path: "honorees.name", message: "Enter the name" });
	});
});
