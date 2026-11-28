import { describe, expect, it } from "vitest";

import { honoreeNames } from "@/features/events/utils/honoree-names";

describe("honoreeNames", () => {
	it("should join a couple with ও on a Bengali event", () => {
		expect(
			honoreeNames(
				{
					type: "wedding",
					groom: { name: "রাফি আহমেদ", parents: "" },
					bride: { name: "নাদিয়া ইসলাম", parents: "" }
				},
				"bn"
			)
		).toBe("রাফি আহমেদ ও নাদিয়া ইসলাম");
	});

	it("should join an anniversary couple with & on an English event", () => {
		expect(
			honoreeNames(
				{ type: "anniversary", partnerOne: "Selim Hossain", partnerTwo: "Rina Hossain", years: 25 },
				"en"
			)
		).toBe("Selim Hossain & Rina Hossain");
	});

	it("should give the birthday person's name alone", () => {
		expect(honoreeNames({ type: "birthday", name: "Tania", age: 5 }, "en")).toBe("Tania");
	});

	it("should be empty when the event has no honorees", () => {
		expect(honoreeNames({ type: "other" }, "en")).toBe("");
	});
});
