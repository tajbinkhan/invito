import { describe, expect, it } from "vitest";

import { parseGuestList } from "@/features/invitations/utils/parse-guest-list";

describe("parseGuestList", () => {
	it("should read one guest per line with the line number", () => {
		const parsed = parseGuestList("Rahim Uddin\nSelina Begum");

		expect(parsed).toEqual([
			{ line: 1, name: "Rahim Uddin", phone: "" },
			{ line: 2, name: "Selina Begum", phone: "" }
		]);
	});

	it.each([
		["Rahim Uddin 01711-223344", "Rahim Uddin", "01711-223344"],
		["Rahim Uddin, +880 1711 223344", "Rahim Uddin", "+880 1711 223344"],
		["Rahim Uddin\t01711223344", "Rahim Uddin", "01711223344"],
		["Rahim Uddin; 01711223344", "Rahim Uddin", "01711223344"],
		["Rahim Uddin - 01711223344", "Rahim Uddin", "01711223344"],
		["Rahim Uddin | 01711223344 ", "Rahim Uddin", "01711223344"],
		["রহিম উদ্দিন ০১৭১১২২৩৩৪৪", "রহিম উদ্দিন", "01711223344"]
	])("should split %j into a name and a phone number", (text, name, phone) => {
		expect(parseGuestList(text)).toEqual([{ line: 1, name, phone }]);
	});

	it.each([
		// Below the six digits a phone number needs: the digits stay in the name.
		["Uncle 12345", "Uncle 12345"],
		["Table 2 guests", "Table 2 guests"],
		["Rahim Uddin", "Rahim Uddin"]
	])("should keep %j as a name with no phone number", (text, name) => {
		expect(parseGuestList(text)).toEqual([{ line: 1, name, phone: "" }]);
	});

	it("should read a six-digit number at the end as a phone number", () => {
		expect(parseGuestList("Uncle 123456")).toEqual([{ line: 1, name: "Uncle", phone: "123456" }]);
	});

	it("should skip blank lines and keep the original line numbers", () => {
		const parsed = parseGuestList("\r\nRahim Uddin\r\n   \r\n\r\nSelina Begum\r\n");

		expect(parsed).toEqual([
			{ line: 2, name: "Rahim Uddin", phone: "" },
			{ line: 5, name: "Selina Begum", phone: "" }
		]);
	});

	it.each([
		["1. Rahim Uddin", "Rahim Uddin"],
		["12) Rahim Uddin", "Rahim Uddin"],
		["- Rahim Uddin", "Rahim Uddin"],
		["•  Rahim   Uddin  ", "Rahim Uddin"]
	])("should drop list numbering and extra spaces from %j", (text, name) => {
		expect(parseGuestList(text)).toEqual([{ line: 1, name, phone: "" }]);
	});

	it("should return an empty name when a line holds only a phone number", () => {
		expect(parseGuestList("01711223344")).toEqual([{ line: 1, name: "", phone: "01711223344" }]);
	});

	it.each(["", "   ", "\n\n"])("should return no guests when the text is %j", text => {
		expect(parseGuestList(text)).toEqual([]);
	});

	it.each([
		["spaces", "1" + " ".repeat(30_000) + "x"],
		["dashes and spaces", "1" + " -".repeat(15_000) + "x"],
		["digits and spaces", "1 ".repeat(15_000) + "-x"]
	])("should read a long line of %s in well under 50 ms", (_, text) => {
		const started = performance.now();

		parseGuestList(text);

		expect(performance.now() - started).toBeLessThan(50);
	});
});
