import { describe, expect, it } from "vitest";

import type { EventType } from "@/features/card-content/types/event-type";
import type { Honorees } from "@/features/invitations/schemas/event-schemas";
import {
	forHonoreeShape,
	honoreeShape,
	matchHonorees
} from "@/features/invitations/utils/honoree-shape";

const couple = { name: "Rafi Ahmed", parents: "" };

describe("honoreeShape", () => {
	it.each<[EventType, string]>([
		["wedding", "couple"],
		["walima", "couple"],
		["holud", "couple"],
		["engagement", "couple"],
		["anniversary", "anniversary"],
		["birthday", "birthday"],
		["other", "none"]
	])("should give %j events the %j honorees", (eventType, shape) => {
		expect(honoreeShape(eventType)).toBe(shape);
	});
});

describe("forHonoreeShape", () => {
	it.each<[EventType, string]>([
		["holud", "couple holud"],
		["anniversary", "anniversary"],
		["birthday", "birthday"],
		["other", "none"]
	])("should call the handler for %j events", (eventType, expected) => {
		const result = forHonoreeShape(eventType, {
			couple: type => `couple ${type}`,
			anniversary: () => "anniversary",
			birthday: () => "birthday",
			none: () => "none"
		});

		expect(result).toBe(expected);
	});
});

describe("matchHonorees", () => {
	it.each<[Honorees, string]>([
		[{ type: "walima", groom: couple, bride: couple }, "couple walima"],
		[{ type: "anniversary", partnerOne: "A", partnerTwo: "B", years: 25 }, "25 years"],
		[{ type: "birthday", name: "Tania", age: 5 }, "Tania"],
		[{ type: "other" }, "none"]
	])("should pass %j to the handler for its shape", (honorees, expected) => {
		const result = matchHonorees(honorees, {
			couple: ({ type }) => `couple ${type}`,
			anniversary: ({ years }) => `${years} years`,
			birthday: ({ name }) => name,
			none: () => "none"
		});

		expect(result).toBe(expected);
	});
});
