import { describe, expect, it } from "vitest";

import { csvCell, toCsv } from "./to-csv";

describe("csvCell", () => {
	it.each([
		["plain text", "Rahim Uddin", "Rahim Uddin"],
		["Bengali text", "রহিম উদ্দিন", "রহিম উদ্দিন"],
		["empty", "", ""],
		["a comma", "Uddin, Rahim", '"Uddin, Rahim"'],
		["a double quote", 'Rahim "Raju" Uddin', '"Rahim ""Raju"" Uddin"'],
		["a line feed", "Rahim\nUddin", '"Rahim\nUddin"'],
		["a carriage return", "Rahim\rUddin", '"Rahim\rUddin"']
	])("should quote only when needed for %s", (_label, value, expected) => {
		expect(csvCell(value)).toBe(expected);
	});

	it.each([
		["=", "=SUM(A1:A9)", "'=SUM(A1:A9)"],
		["+", "+8801711000000", "'+8801711000000"],
		["-", "-1+1", "'-1+1"],
		["@", "@cmd", "'@cmd"],
		["a tab", "\t=1", "'\t=1"],
		["a carriage return", "\r=1", "\"'\r=1\""]
	])("should prefix a single quote when a cell starts with %s", (_label, value, expected) => {
		expect(csvCell(value)).toBe(expected);
	});

	it("should leave a formula character that is not first alone", () => {
		expect(csvCell("Rahim = Raju")).toBe("Rahim = Raju");
	});

	it("should quote a formula cell that also has a comma", () => {
		expect(csvCell("=A1,B1")).toBe('"\'=A1,B1"');
	});
});

describe("toCsv", () => {
	it("should start with a byte order mark and end each row with CRLF", () => {
		const text = toCsv([
			["Name", "Phone"],
			["Rahim", "01711"]
		]);

		expect(text).toBe("﻿Name,Phone\r\nRahim,01711\r\n");
	});

	it("should keep line breaks inside a quoted cell and rows apart", () => {
		expect(toCsv([["a\nb", "c"]])).toBe('﻿"a\nb",c\r\n');
	});

	it("should write one line for a header with no data rows", () => {
		expect(toCsv([["Name"]])).toBe("﻿Name\r\n");
	});
});
