import { describe, expect, it, vi } from "vitest";

import { buildGuestCsvResponse, guestCsvFilename, guestListCsv } from "./guest-csv-response";
import type { GuestExport } from "@/features/invitations/utils/guest-list";

const sample: GuestExport = {
	eventTitle: "Rahim & Karim's Wedding",
	rows: [
		{
			name: "রহিম উদ্দিন",
			phone: "01711-223344",
			sent: true,
			reminded: true,
			opened: false,
			rsvp: "Coming",
			partySize: 2,
			seatLimit: 3,
			design: "Navy jali",
			joinedVia: "host"
		},
		{
			name: '=HYPERLINK("http://example.test")',
			phone: "",
			sent: false,
			reminded: false,
			opened: false,
			rsvp: "No answer",
			partySize: null,
			seatLimit: 2,
			design: "Red and gold",
			joinedVia: "event-link"
		}
	]
};

describe("guestListCsv", () => {
	it("should write a header and one row per guest, with Bengali names, formula guards and how each guest joined", () => {
		expect(guestListCsv(sample)).toBe(
			"﻿Name,Phone,Sent,Reminded,Opened,RSVP,Party size,Seat limit,Design,Joined via\r\n" +
				"রহিম উদ্দিন,01711-223344,Yes,Yes,No,Coming,2,3,Navy jali,Host\r\n" +
				'"\'=HYPERLINK(""http://example.test"")",,No,No,No,No answer,,2,Red and gold,Event link\r\n'
		);
	});

	it("should write only the header for an event with no guests", () => {
		expect(guestListCsv({ eventTitle: "x", rows: [] })).toBe(
			"﻿Name,Phone,Sent,Reminded,Opened,RSVP,Party size,Seat limit,Design,Joined via\r\n"
		);
	});
});

describe("guestCsvFilename", () => {
	it.each([
		["Rahim & Karim's Wedding", "rahim-karim-s-wedding-guests.csv"],
		["  Eid Dinner  ", "eid-dinner-guests.csv"],
		["বিয়ের দাওয়াত", "guest-list.csv"],
		["", "guest-list.csv"],
		['a"b\r\nContent-Type: x', "a-b-content-type-x-guests.csv"],
		["../../etc/passwd", "etc-passwd-guests.csv"]
	])("should turn %j into %j", (title, expected) => {
		expect(guestCsvFilename(title)).toBe(expected);
	});

	it("should keep a long title under 80 characters with no trailing hyphen", () => {
		const name = guestCsvFilename(`${"word ".repeat(40)}`);

		expect(name.length).toBeLessThanOrEqual(80);
		expect(name).not.toMatch(/-+-guests/);
	});
});

describe("buildGuestCsvResponse", () => {
	it("should return the CSV file with its type and a download filename for the owner", async () => {
		const exportGuests = vi.fn().mockResolvedValue(sample);

		const response = await buildGuestCsvResponse({ exportGuests }, "host-1", "event-1");

		expect(exportGuests).toHaveBeenCalledWith("host-1", "event-1");
		expect(response.status).toBe(200);
		expect(response.headers.get("Content-Type")).toBe("text/csv; charset=utf-8");
		expect(response.headers.get("Content-Disposition")).toBe(
			'attachment; filename="rahim-karim-s-wedding-guests.csv"'
		);
		expect(new TextDecoder("utf-8", { ignoreBOM: true }).decode(await response.arrayBuffer())).toBe(
			guestListCsv(sample)
		);
	});

	it("should return 404 with no file when the host does not own the event", async () => {
		const exportGuests = vi.fn().mockResolvedValue(null);

		const response = await buildGuestCsvResponse({ exportGuests }, "host-2", "event-1");

		expect(response.status).toBe(404);
		expect(await response.text()).toBe("");
	});

	it("should return 401 without asking for the list when nobody is signed in", async () => {
		const exportGuests = vi.fn();

		const response = await buildGuestCsvResponse({ exportGuests }, null, "event-1");

		expect(response.status).toBe(401);
		expect(exportGuests).not.toHaveBeenCalled();
	});
});
